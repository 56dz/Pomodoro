// pomonative —— 有道词典笔 X6 Pro 番茄钟 native JSAPI 模块（纯 C，aarch64 Linux）
// 功能：读 packages.json、探测文件、隐藏/恢复应用图标、启动其他小程序。
// 编译：zig cc -target aarch64-linux-gnu.2.17（见 native/build.ps1）。
// 禁止 __DATE__/__TIME__（zig cc -Wdate-time 直接编译失败）。
#include <jquick_config.h>
#include <jsmodules/JSCModuleExtension.h>
#include <quickjs/quickjs.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <errno.h>
#include <unistd.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <fcntl.h>

#define PKG_ROOT "/userdisk/miniapp/data/mini_app/pkg/"
#define BACKUP_DIR "/userdisk/miniapp/data/mini_app/pkg/8002026120600001/data/hidden_icons/"
#define BACKUP_DIR_LEN 62
#define PACKAGES_JSON_PATH "/userdisk/miniapp/data/mini_app/pkg/packages.json"
#define MAX_READ_SIZE (2 * 1024 * 1024)

/* ---------------- JSON 字符串工具 ---------------- */

/* 可靠 JSON 字符串转义：双引号、反斜杠、控制字符（\n \r \t 及 <0x20），尾部自动补 '"' */
static char *json_escape(const char *in) {
    if (!in) in = "";
    size_t n = strlen(in);
    /* 最坏情况每个字节变成 \uXXXX（6 字节） */
    size_t cap = n * 6 + 3;
    char *out = (char *)malloc(cap);
    if (!out) return NULL;
    size_t o = 0;
    out[o++] = '"';
    for (size_t i = 0; i < n; i++) {
        unsigned char c = (unsigned char)in[i];
        switch (c) {
            case '"':  out[o++] = '\\'; out[o++] = '"';  break;
            case '\\': out[o++] = '\\'; out[o++] = '\\'; break;
            case '\n': out[o++] = '\\'; out[o++] = 'n';  break;
            case '\r': out[o++] = '\\'; out[o++] = 'r';  break;
            case '\t': out[o++] = '\\'; out[o++] = 't';  break;
            case '\b': out[o++] = '\\'; out[o++] = 'b';  break;
            case '\f': out[o++] = '\\'; out[o++] = 'f';  break;
            default:
                if (c < 0x20) {
                    snprintf(out + o, 7, "\\u%04x", c);
                    o += 6;
                } else {
                    out[o++] = (char)c;
                }
        }
    }
    out[o++] = '"';
    out[o] = '\0';
    return out;
}

/* 快速拼 JSON：parts 全为已转义好的片段或字面量，末尾补 '}' */
static char *json_object(const char *k1, const char *v1_raw_escaped, const char *k2, const char *v2_raw_escaped, int has_v2) {
    /* 简化拼装：最多两个 kv，值已带引号 */
    size_t cap = strlen(k1) + strlen(v1_raw_escaped) + (has_v2 ? strlen(k2) + strlen(v2_raw_escaped) : 0) + 16;
    char *out = (char *)malloc(cap);
    if (!out) return NULL;
    if (has_v2) {
        snprintf(out, cap, "{\"%s\":%s,\"%s\":%s}", k1, v1_raw_escaped, k2, v2_raw_escaped);
    } else {
        snprintf(out, cap, "{\"%s\":%s}", k1, v1_raw_escaped);
    }
    return out;
}

/* 返回字符串字面量：绝不 free */
static JSValue make_json_lit(JSContext *ctx, const char *lit) {
    return JS_NewString(ctx, lit);
}

/* 返回 malloc 出来的堆字符串：JS_NewString 后立即 free 堆缓冲 */
static JSValue make_json_owned(JSContext *ctx, char *heap_json) {
    JSValue r = JS_NewString(ctx, heap_json ? heap_json : "{\"ok\":false,\"error\":\"oom\"}");
    free(heap_json);
    return r;
}

static JSValue make_err(JSContext *ctx, const char *msg) {
    char *em = json_escape(msg);
    if (!em) return make_json_lit(ctx, "{\"ok\":false,\"error\":\"oom\"}");
    char *out = (char *)malloc(strlen(em) + 48);
    if (!out) { free(em); return make_json_lit(ctx, "{\"ok\":false,\"error\":\"oom\"}"); }
    snprintf(out, strlen(em) + 48, "{\"ok\":false,\"error\":%s}", em);
    free(em);
    return make_json_owned(ctx, out);
}

/* ---------------- 参数解析 ---------------- */

static int arg_str(JSContext *ctx, JSValueConst *argv, int index, const char **out) {
    const char *s = JS_ToCString(ctx, argv[index]);
    if (!s) return -1;
    *out = s;
    return 0;
}

static int str_has_dotdot(const char *s) {
    return strstr(s, "..") != NULL;
}

static int str_prefix(const char *s, const char *prefix) {
    return strncmp(s, prefix, strlen(prefix)) == 0;
}

/* ---------------- 文件工具 ---------------- */

static int mkdir_p(const char *path) {
    char tmp[512];
    size_t len = strlen(path);
    if (len >= sizeof(tmp)) return -1;
    memcpy(tmp, path, len + 1);
    for (size_t i = 1; i < len; i++) {
        if (tmp[i] == '/') {
            tmp[i] = '\0';
            if (mkdir(tmp, 0755) != 0 && errno != EEXIST) return -1;
            tmp[i] = '/';
        }
    }
    if (mkdir(tmp, 0755) != 0 && errno != EEXIST) return -1;
    return 0;
}

static int copy_file(const char *src, const char *dst) {
    int fd_in = open(src, O_RDONLY);
    if (fd_in < 0) return -1;
    int fd_out = open(dst, O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (fd_out < 0) { close(fd_in); return -1; }
    char buf[8192];
    ssize_t r;
    int fail = 0;
    while ((r = read(fd_in, buf, sizeof(buf))) > 0) {
        ssize_t w = write(fd_out, buf, (size_t)r);
        if (w != r) { fail = 1; break; }
    }
    if (r < 0) fail = 1;
    close(fd_in);
    if (close(fd_out) != 0) fail = 1;
    if (fail) { unlink(dst); return -1; }
    return 0;
}

/* rename 优先，跨文件系统（EXDEV 等）失败则 copy+unlink */
static int move_file(const char *src, const char *dst) {
    if (rename(src, dst) == 0) return 0;
    if (copy_file(src, dst) != 0) return -1;
    if (unlink(src) != 0) return -1;
    return 0;
}

/* ---------------- JS 导出函数 ---------------- */

static JSValue js_ping(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val; (void)argc; (void)argv;
    return make_json_lit(ctx, "{\"ok\":true,\"version\":\"1.0.0\"}");
}

static JSValue js_readPackagesJson(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val; (void)argc; (void)argv;
    FILE *fp = fopen(PACKAGES_JSON_PATH, "rb");
    if (!fp) {
        char msg[192];
        snprintf(msg, sizeof(msg), "open failed: %s", strerror(errno));
        return make_err(ctx, msg);
    }
    char *buf = (char *)malloc(MAX_READ_SIZE + 1);
    if (!buf) { fclose(fp); return make_err(ctx, "oom"); }
    size_t total = 0;
    size_t n;
    int too_big = 0;
    while ((n = fread(buf + total, 1, 4096, fp)) > 0) {
        total += n;
        if (total > MAX_READ_SIZE) { too_big = 1; break; }
    }
    fclose(fp);
    if (too_big) { free(buf); return make_err(ctx, "packages.json exceeds 2MB"); }
    buf[total] = '\0';
    char *raw_esc = json_escape(buf);
    free(buf);
    if (!raw_esc) return make_err(ctx, "oom");
    char *out = (char *)malloc(strlen(raw_esc) + 64);
    if (!out) { free(raw_esc); return make_err(ctx, "oom"); }
    snprintf(out, strlen(raw_esc) + 64, "{\"ok\":true,\"raw\":%s}", raw_esc);
    free(raw_esc);
    return make_json_owned(ctx, out);
}

static JSValue js_fileExists(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val;
    if (argc < 1) return make_err(ctx, "missing path");
    const char *path = NULL;
    if (arg_str(ctx, argv, 0, &path) < 0) {
        return make_err(ctx, "path not a string");
    }
    if (!path[0]) {
        JS_FreeCString(ctx, path);
        return make_err(ctx, "empty path");
    }
    int exists = access(path, F_OK) == 0;
    JS_FreeCString(ctx, path);
    return make_json_lit(ctx, exists ? "{\"ok\":true,\"exists\":true}" : "{\"ok\":true,\"exists\":false}");
}

static JSValue js_hideAppIcon(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val;
    if (argc < 3) return make_err(ctx, "need appid, iconFullPath, backupName");
    const char *appid = NULL, *iconFullPath = NULL, *backupName = NULL;
    if (arg_str(ctx, argv, 0, &appid) < 0 ||
        arg_str(ctx, argv, 1, &iconFullPath) < 0 ||
        arg_str(ctx, argv, 2, &backupName) < 0) {
        return make_err(ctx, "bad args");
    }
    /* 安全检查 */
    if (!appid[0]) { goto bad; }
    if (!iconFullPath[0] || !str_prefix(iconFullPath, PKG_ROOT) || str_has_dotdot(iconFullPath)) {
        goto bad;
    }
    if (!backupName[0] || strchr(backupName, '/') != NULL || str_has_dotdot(backupName)) {
        goto bad;
    }
    if (mkdir_p(BACKUP_DIR) != 0) {
        JS_FreeCString(ctx, appid);
        JS_FreeCString(ctx, iconFullPath);
        JS_FreeCString(ctx, backupName);
        return make_err(ctx, "mkdir backup dir failed");
    }
    {
        char backupPath[768];
        int w = snprintf(backupPath, sizeof(backupPath), "%s%s", BACKUP_DIR, backupName);
        if (w <= 0 || (size_t)w >= sizeof(backupPath)) {
            JS_FreeCString(ctx, appid);
            JS_FreeCString(ctx, iconFullPath);
            JS_FreeCString(ctx, backupName);
            return make_err(ctx, "backup path too long");
        }
        if (move_file(iconFullPath, backupPath) != 0) {
            char msg[256];
            snprintf(msg, sizeof(msg), "move failed: %s", strerror(errno));
            JS_FreeCString(ctx, appid);
            JS_FreeCString(ctx, iconFullPath);
            JS_FreeCString(ctx, backupName);
            return make_err(ctx, msg);
        }
        char *bp_esc = json_escape(backupPath);
        JS_FreeCString(ctx, appid);
        JS_FreeCString(ctx, iconFullPath);
        JS_FreeCString(ctx, backupName);
        if (!bp_esc) return make_err(ctx, "oom");
        char *out = (char *)malloc(strlen(bp_esc) + 64);
        if (!out) { free(bp_esc); return make_err(ctx, "oom"); }
        snprintf(out, strlen(bp_esc) + 64, "{\"ok\":true,\"backupPath\":%s}", bp_esc);
        free(bp_esc);
        return make_json_owned(ctx, out);
    }
bad:
    JS_FreeCString(ctx, appid);
    JS_FreeCString(ctx, iconFullPath);
    JS_FreeCString(ctx, backupName);
    return make_err(ctx, "invalid args: path must be under pkg root, no '..'");
}

static JSValue js_restoreAppIcon(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val;
    if (argc < 2) return make_err(ctx, "need backupPath, iconFullPath");
    const char *backupPath = NULL, *iconFullPath = NULL;
    if (arg_str(ctx, argv, 0, &backupPath) < 0 ||
        arg_str(ctx, argv, 1, &iconFullPath) < 0) {
        return make_err(ctx, "bad args");
    }
    int ok =
        backupPath[0] && str_prefix(backupPath, BACKUP_DIR) && !str_has_dotdot(backupPath) &&
        iconFullPath[0] && str_prefix(iconFullPath, PKG_ROOT) && !str_has_dotdot(iconFullPath);
    if (!ok) {
        JS_FreeCString(ctx, backupPath);
        JS_FreeCString(ctx, iconFullPath);
        return make_err(ctx, "invalid args: backupPath must be under hidden_icons, iconPath under pkg root, no '..'");
    }
    if (move_file(backupPath, iconFullPath) != 0) {
        char msg[256];
        snprintf(msg, sizeof(msg), "restore failed: %s", strerror(errno));
        JS_FreeCString(ctx, backupPath);
        JS_FreeCString(ctx, iconFullPath);
        return make_err(ctx, msg);
    }
    JS_FreeCString(ctx, backupPath);
    JS_FreeCString(ctx, iconFullPath);
    return make_json_lit(ctx, "{\"ok\":true}");
}

static JSValue js_launchApp(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val;
    if (argc < 1) return make_err(ctx, "missing appid");
    const char *appid = NULL;
    if (arg_str(ctx, argv, 0, &appid) < 0) return make_err(ctx, "appid not a string");
    size_t len = strlen(appid);
    int valid = len >= 1 && len <= 32;
    for (size_t i = 0; valid && i < len; i++) {
        if (appid[i] < '0' || appid[i] > '9') valid = 0;
    }
    if (!valid) {
        JS_FreeCString(ctx, appid);
        return make_err(ctx, "invalid appid: 1-32 digits only");
    }
    /* 宿主 SIGCHLD=SIG_IGN：子进程自动回收，父进程不 waitpid，避免阻塞 JS 线程 */
    pid_t pid = fork();
    if (pid < 0) {
        char msg[128];
        snprintf(msg, sizeof(msg), "fork failed: %s", strerror(errno));
        JS_FreeCString(ctx, appid);
        return make_err(ctx, msg);
    }
    if (pid == 0) {
        execl("/bin/miniapp_cli", "miniapp_cli", "start", appid, "index", (char *)NULL);
        _exit(127);
    }
    JS_FreeCString(ctx, appid);
    return make_json_lit(ctx, "{\"ok\":true}");
}

/* 原子写 packages.json：先写 .tmp（fsync），全部成功后 rename 覆盖。
   这是 X6 Pro 系统桌面隐藏软件的真正机制：改写 props.addDesktop 全 false。 */
static JSValue js_writePackagesJson(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val;
    if (argc < 1) return make_err(ctx, "missing content");
    const char *content = NULL;
    if (arg_str(ctx, argv, 0, &content) < 0) return make_err(ctx, "content not a string");
    size_t len = strlen(content);
    if (len == 0 || len > MAX_READ_SIZE || content[0] != '{') {
        JS_FreeCString(ctx, content);
        return make_err(ctx, "invalid content: must be non-empty JSON object <= 2MB");
    }
    const char *tmp_path = PKG_ROOT "packages.json.tmp";
    int fd = open(tmp_path, O_WRONLY | O_CREAT | O_TRUNC, 0644);
    if (fd < 0) {
        char msg[192];
        snprintf(msg, sizeof(msg), "open tmp failed: %s", strerror(errno));
        JS_FreeCString(ctx, content);
        return make_err(ctx, msg);
    }
    size_t off = 0;
    int fail = 0;
    while (off < len) {
        ssize_t w = write(fd, content + off, len - off);
        if (w < 0) {
            if (errno == EINTR) continue;
            fail = 1;
            break;
        }
        off += (size_t)w;
    }
    if (!fail && fsync(fd) != 0) fail = 1;
    if (close(fd) != 0) fail = 1;
    JS_FreeCString(ctx, content);
    if (fail) {
        unlink(tmp_path);
        return make_err(ctx, "write tmp failed");
    }
    if (rename(tmp_path, PACKAGES_JSON_PATH) != 0) {
        char msg[192];
        snprintf(msg, sizeof(msg), "rename tmp failed: %s", strerror(errno));
        unlink(tmp_path);
        return make_err(ctx, msg);
    }
    return make_json_lit(ctx, "{\"ok\":true}");
}

/* ---------------- 模块注册 ---------------- */

static const struct {
    const char *name;
    JSCFunction *fn;
    int argc;
} pomonative_funcs[] = {
    { "ping",             js_ping,             0 },
    { "readPackagesJson", js_readPackagesJson, 0 },
    { "fileExists",       js_fileExists,       1 },
    { "hideAppIcon",      js_hideAppIcon,      3 },
    { "restoreAppIcon",   js_restoreAppIcon,   2 },
    { "launchApp",        js_launchApp,        1 },
    { "writePackagesJson", js_writePackagesJson, 1 },
};

static int pomonative_module_init(JSContext *ctx, JSModuleDef *m) {
    JSValue def = JS_NewObject(ctx);
    if (JS_IsException(def)) return -1;
    for (size_t i = 0; i < sizeof(pomonative_funcs) / sizeof(pomonative_funcs[0]); i++) {
        /* 每个函数既挂到 default 对象，也作为模块命名导出 */
        JSValue fn = JS_NewCFunction(ctx, pomonative_funcs[i].fn, pomonative_funcs[i].name, pomonative_funcs[i].argc);
        if (JS_IsException(fn)) { JS_FreeValue(ctx, def); return -1; }
        if (JS_SetPropertyStr(ctx, def, pomonative_funcs[i].name, fn) < 0) { JS_FreeValue(ctx, def); return -1; }
        JSValue fn2 = JS_NewCFunction(ctx, pomonative_funcs[i].fn, pomonative_funcs[i].name, pomonative_funcs[i].argc);
        if (JS_SetModuleExport(ctx, m, pomonative_funcs[i].name, fn2) < 0) { JS_FreeValue(ctx, def); return -1; }
    }
    if (JS_SetModuleExport(ctx, m, "default", def) < 0) return -1;
    return 0;
}

static JSModuleDef *pomonative_module_load(JSContext *ctx, const char *name) {
    JSModuleDef *m = JS_NewCModule(ctx, name, pomonative_module_init);
    if (!m) return NULL;
    for (size_t i = 0; i < sizeof(pomonative_funcs) / sizeof(pomonative_funcs[0]); i++) {
        if (JS_AddModuleExport(ctx, m, pomonative_funcs[i].name) < 0) return NULL;
    }
    if (JS_AddModuleExport(ctx, m, "default") < 0) return NULL;
    return m;
}

extern void registerCModuleLoader(const char *name, LoadCModuleFunction loader);

JQUICK_EXPORT void custom_init_jsapis(void) {
    registerCModuleLoader("pomonative", (LoadCModuleFunction)pomonative_module_load);
}
