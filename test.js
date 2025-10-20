import { Y as b, a as k, h as H, i as R, n as x, d as q } from "./data-ec707703.js";
import { L as v } from "./labelHelp-06015d89.js";
import { S as f } from "./index-c59887db.js";
import { I as z, a as O } from "./index-0b2bd14f.js";
import { d as Y, N as W, r as G, c as T, f as $, w as y, i, j, k as r, l as n, q as e, b_ as h, F as A, n as F, t as p, p as B, B as L, x as K, v as c } from "./index-4da3f24a.js";
import { S as g, b as Q } from "./index-410aa659.js";
import { T as X } from "./index-f0651130.js";
import { F as d, S as N } from "./index-6f718ccf.js";
const Z = {
    grid: "~ cols-3",
    "gap-x-10": ""
}
    , ie = Y({
        __name: "basicFormPart",
        props: {
            projects: {},
            gettingProject: {
                type: Boolean
            },
            projectLang: {},
            modules: {},
            gettingModules: {
                type: Boolean
            },
            branches: {},
            gettingBranch: {
                type: Boolean
            },
            commits: {},
            fluids: {},
            gettingFluid: {
                type: Boolean
            },
            pipelines: {},
            gettingProjectDetail: {
                type: Boolean
            },
            formRef: {}
        },
        emits: ["searchBranch"],
        setup(w) {
            const s = w
                , { form: a } = W("form-data")
                , U = G(!1)
                , E = (l, t) => {
                    U.value = t.needModel === b,
                        a.projectName = l,
                        a.serviceName = [],
                        a.branch = void 0,
                        a.fluidTag = void 0
                }
                , u = T(() => s.projectLang[a.projectName || ""])
                , V = (l, t) => {
                    var m, o;
                    a.branch = l,
                        a.commitId = (m = s.commits[l]) == null ? void 0 : m.commitId,
                        a.remark = (o = s.commits[l]) == null ? void 0 : o.commitTitle
                }
                , I = async (l, t) => {
                    var m;
                    return s.gettingBranch ? Promise.resolve() : t && !((m = s.branches) != null && m.find(o => o.value === t)) ? Promise.reject("分支不存在") : Promise.resolve()
                }
                , P = () => {
                    var l;
                    a.branch && (a.remark = (l = s.commits[a.branch]) == null ? void 0 : l.commitTitle)
                }
                , J = T(() => {
                    if (a.pipelineMode === "FACTORY")
                        return [{
                            label: "sonar",
                            value: "sonar"
                        }];
                    const l = [{
                        label: "corax",
                        value: "corax"
                    }];
                    return (s.projectLang[a.projectName || ""] || "JAVA") === "JAVA" && l.unshift({
                        label: "sonar",
                        value: "sonar"
                    }),
                        l
                }
                )
                , C = T(() => a.prepareStaging === b || a.action === k);
            $(() => {
                C.value && (a.pipelineMode !== "FACTORY" ? a.securityLevel = "corax" : a.securityLevel = "sonar")
            }
            ),
                y(() => s.gettingFluid, () => {
                    var l;
                    !s.gettingFluid && ((l = s.fluids) != null && l.length) && !a.fluidTag && (a.fluidTag = s.fluids[0].value)
                }
                ),
                y(() => s.gettingModules, () => {
                    var l, t, m;
                    !s.gettingModules && ((l = s.modules) == null ? void 0 : l.length) == 1 && !((t = a.serviceName) != null && t.length) && (a.serviceName = [s.modules[0].value],
                        (m = s.formRef) == null || m.validate(["serviceName"]))
                }
                );
            const D = ["JAVA", "NODE", "WEB", "STATICWEB", "VM"];
            y(u, () => {
                u.value !== "JAVA" && (a.jacocoOn = !1)
            }
            );
            const S = [{
                value: "beta",
                disabled: !1
            }, {
                value: "alpha",
                disabled: !1
            }, {
                value: "rc",
                disabled: !1
            }, {
                value: "release",
                disabled: !0
            }];
            return y(() => a.action && u.value === "PUBLISH_NODEJS", () => {
                a.action === k ? (a.publishType = "release",
                    S.forEach(l => {
                        l.value !== "release" ? l.disabled = !0 : l.disabled = !1
                    }
                    )) : (a.publishType = "alpha",
                        S.forEach(l => {
                            l.value == "release" ? l.disabled = !0 : l.disabled = !1
                        }
                        ))
            }
            ),
                (l, t) => {
                    var m;
                    return i(),
                        j("div", Z, [r(e(d), {
                            label: "项目",
                            name: "projectName",
                            rules: [{
                                required: !0,
                                trigger: "change",
                                message: "未选择项目"
                            }]
                        }, {
                            default: n(() => [r(e(g), {
                                value: e(a).projectName,
                                "onUpdate:value": t[0] || (t[0] = o => e(a).projectName = o),
                                "show-search": "",
                                placeholder: "请选择项目",
                                onSelect: E,
                                dropdownMatchSelectWidth: 350,
                                loading: l.gettingProject
                            }, h({
                                default: n(() => [(i(!0),
                                    j(A, null, F(l.projects, o => (i(),
                                        p(e(Q), {
                                            value: o.value,
                                            key: o.value
                                        }, {
                                            default: n(() => [B("span", null, L(o.value), 1), (i(!0),
                                                j(A, null, F(o.tags, M => (i(),
                                                    p(e(X), {
                                                        color: "cyan",
                                                        "ml-2": "",
                                                        "mr-0": "",
                                                        bordered: !1,
                                                        key: M
                                                    }, {
                                                        default: n(() => [K(L(M), 1)]),
                                                        _: 2
                                                    }, 1024))), 128))]),
                                            _: 2
                                        }, 1032, ["value"]))), 128))]),
                                _: 2
                            }, [l.gettingProject ? {
                                name: "notFoundContent",
                                fn: n(() => [r(e(f), {
                                    size: "small"
                                })]),
                                key: "0"
                            } : void 0]), 1032, ["value", "loading"])]),
                            _: 1
                        }), u.value !== "VM" && u.value !== "PUBLISH_NODEJS" ? (i(),
                            p(e(d), {
                                key: 0,
                                label: "模块",
                                name: "serviceName",
                                rules: [{
                                    trigger: "change",
                                    type: "array",
                                    required: !0,
                                    message: "未选择模块"
                                }]
                            }, {
                                tooltip: n(() => [r(e(v), {
                                    "important-flex": "",
                                    content: e(H),
                                    label: ""
                                }, null, 8, ["content"])]),
                                default: n(() => [r(e(g), {
                                    value: e(a).serviceName,
                                    "onUpdate:value": t[1] || (t[1] = o => e(a).serviceName = o),
                                    "show-search": "",
                                    mode: "multiple",
                                    placeholder: "请选择模块",
                                    options: l.modules,
                                    dropdownMatchSelectWidth: 350,
                                    loading: l.gettingModules,
                                    maxTagCount: "responsive"
                                }, h({
                                    _: 2
                                }, [l.gettingModules ? {
                                    name: "notFoundContent",
                                    fn: n(() => [r(e(f), {
                                        size: "small"
                                    })]),
                                    key: "0"
                                } : void 0]), 1032, ["value", "options", "loading"])]),
                                _: 1
                            })) : c("", !0), r(e(d), {
                                label: "分支",
                                name: "branch",
                                rules: [{
                                    trigger: "change",
                                    required: !0,
                                    message: "未选择代码分支"
                                }, {
                                    validator: I
                                }]
                            }, h({
                                default: n(() => [r(e(g), {
                                    value: e(a).branch,
                                    "onUpdate:value": t[2] || (t[2] = o => e(a).branch = o),
                                    "show-search": "",
                                    placeholder: "可模糊搜索",
                                    options: l.branches,
                                    dropdownMatchSelectWidth: 250,
                                    onSelect: V,
                                    onSearch: t[3] || (t[3] = o => l.$emit("searchBranch", o)),
                                    loading: l.gettingBranch
                                }, h({
                                    _: 2
                                }, [l.gettingBranch ? {
                                    name: "notFoundContent",
                                    fn: n(() => [r(e(f), {
                                        size: "small"
                                    })]),
                                    key: "0"
                                } : void 0]), 1032, ["value", "options", "loading"])]),
                                _: 2
                            }, [e(a).action === e(k) ? {
                                name: "tooltip",
                                fn: n(() => [r(e(v), {
                                    "important-flex": "",
                                    content: e(R),
                                    label: ""
                                }, null, 8, ["content"])]),
                                key: "0"
                            } : void 0]), 1032, ["rules"]), (((m = l.pipelines) == null ? void 0 : m.length) ?? 0) > 1 ? (i(),
                                p(e(d), {
                                    key: 1,
                                    label: "流水线模式",
                                    name: "pipelineMode",
                                    rules: [{
                                        required: !0,
                                        trigger: "change",
                                        message: "未选择pipeline模式"
                                    }]
                                }, {
                                    default: n(() => [r(e(g), {
                                        value: e(a).pipelineMode,
                                        "onUpdate:value": t[4] || (t[4] = o => e(a).pipelineMode = o),
                                        placeholder: "请选择流水线模式",
                                        options: l.pipelines,
                                        loading: l.gettingProjectDetail
                                    }, null, 8, ["value", "options", "loading"])]),
                                    _: 1
                                })) : c("", !0), u.value !== "VM" && e(a).pipelineMode !== "FACTORY" && u.value !== "PUBLISH_NODEJS" ? (i(),
                                    p(e(d), {
                                        key: 2,
                                        label: "灰度tag",
                                        name: "fluidTag",
                                        rules: [{
                                            trigger: "change",
                                            required: !0,
                                            message: "未选择灰度tag"
                                        }]
                                    }, {
                                        default: n(() => [r(e(g), {
                                            value: e(a).fluidTag,
                                            "onUpdate:value": t[5] || (t[5] = o => e(a).fluidTag = o),
                                            "show-search": "",
                                            placeholder: "请选择灰度tag",
                                            options: l.fluids,
                                            loading: l.gettingFluid
                                        }, h({
                                            _: 2
                                        }, [l.gettingFluid ? {
                                            name: "notFoundContent",
                                            fn: n(() => [r(e(f), {
                                                size: "small"
                                            })]),
                                            key: "0"
                                        } : void 0]), 1032, ["value", "options", "loading"])]),
                                        _: 1
                                    })) : c("", !0), u.value == "PUBLISH_NODEJS" ? (i(),
                                        p(e(d), {
                                            key: 3,
                                            label: "发布类型",
                                            name: "publishType",
                                            rules: [{
                                                trigger: "change",
                                                required: !0,
                                                message: "未选择发布类型"
                                            }]
                                        }, {
                                            default: n(() => [r(e(g), {
                                                value: e(a).publishType,
                                                "onUpdate:value": t[6] || (t[6] = o => e(a).publishType = o),
                                                "show-search": "",
                                                placeholder: "请选择发布类型",
                                                options: S
                                            }, {
                                                notFoundContent: n(() => [r(e(f), {
                                                    size: "small"
                                                })]),
                                                _: 1
                                            }, 8, ["value"])]),
                                            _: 1
                                        })) : c("", !0), U.value ? (i(),
                                            p(e(d), {
                                                key: 4,
                                                label: "模型版本"
                                            }, {
                                                default: n(() => [r(e(z), {
                                                    value: e(a).modelVersion,
                                                    "onUpdate:value": t[7] || (t[7] = o => e(a).modelVersion = o),
                                                    placeholder: "请输入模型版本号"
                                                }, null, 8, ["value"])]),
                                                _: 1
                                            })) : c("", !0), (u.value || "JAVA") === "JAVA" || u.value === "DOT_NET" ? (i(),
                                                p(e(d), {
                                                    key: 5,
                                                    label: "执行单元测试"
                                                }, {
                                                    tooltip: n(() => [r(e(v), {
                                                        "important-flex": "",
                                                        content: e(x),
                                                        label: ""
                                                    }, null, 8, ["content"])]),
                                                    default: n(() => [r(e(N), {
                                                        checked: e(a).needUt,
                                                        "onUpdate:checked": t[8] || (t[8] = o => e(a).needUt = o),
                                                        checkedValue: 1,
                                                        unCheckedValue: 0,
                                                        disabled: e(a).prepareTest === e(b) || e(a).prepareStaging === e(b) || e(a).action === e(k)
                                                    }, null, 8, ["checked", "disabled"])]),
                                                    _: 1
                                                })) : c("", !0), u.value === "JAVA" ? (i(),
                                                    p(e(d), {
                                                        key: 6,
                                                        label: "开启覆盖率采集 Agent"
                                                    }, {
                                                        default: n(() => [r(e(N), {
                                                            checked: e(a).jacocoOn,
                                                            "onUpdate:checked": t[9] || (t[9] = o => e(a).jacocoOn = o)
                                                        }, null, 8, ["checked"])]),
                                                        _: 1
                                                    })) : c("", !0), e(a).jacocoOn ? (i(),
                                                        p(e(d), {
                                                            key: 7,
                                                            label: "包含的模块"
                                                        }, {
                                                            default: n(() => [r(e(g), {
                                                                value: e(a).jacocoIncludes,
                                                                "onUpdate:value": t[10] || (t[10] = o => e(a).jacocoIncludes = o),
                                                                mode: "tags",
                                                                placeholder: "请输入，多个模块用空格或回车分隔",
                                                                style: {
                                                                    width: "100%"
                                                                },
                                                                "token-separators": [" "],
                                                                options: [],
                                                                open: !1
                                                            }, null, 8, ["value"])]),
                                                            _: 1
                                                        })) : c("", !0), e(a).jacocoOn ? (i(),
                                                            p(e(d), {
                                                                key: 8,
                                                                label: "排除的模块"
                                                            }, {
                                                                default: n(() => [r(e(g), {
                                                                    value: e(a).jacocoExcludes,
                                                                    "onUpdate:value": t[11] || (t[11] = o => e(a).jacocoExcludes = o),
                                                                    mode: "tags",
                                                                    placeholder: "请输入，多个模块用空格或回车分隔",
                                                                    style: {
                                                                        width: "100%"
                                                                    },
                                                                    "token-separators": [" "],
                                                                    options: [],
                                                                    open: !1
                                                                }, null, 8, ["value"])]),
                                                                _: 1
                                                            })) : c("", !0), !["HELM", "STATICWEB", "VM", "PUBLISH_NODEJS"].includes(u.value) && e(a).pipelineMode !== "FACTORY" ? (i(),
                                                                p(e(d), {
                                                                    key: 9,
                                                                    label: "检查部署状态"
                                                                }, {
                                                                    tooltip: n(() => [r(e(v), {
                                                                        "important-flex": "",
                                                                        content: e(q),
                                                                        label: ""
                                                                    }, null, 8, ["content"])]),
                                                                    default: n(() => [r(e(N), {
                                                                        checked: e(a).deployStatusCheck,
                                                                        "onUpdate:checked": t[12] || (t[12] = o => e(a).deployStatusCheck = o)
                                                                    }, null, 8, ["checked"])]),
                                                                    _: 1
                                                                })) : c("", !0), u.value !== "VM" && u.value !== "PUBLISH_NODEJS" ? (i(),
                                                                    p(e(d), {
                                                                        key: 10,
                                                                        label: "执行安全检查"
                                                                    }, {
                                                                        tooltip: n(() => [r(e(v), {
                                                                            "important-flex": "",
                                                                            content: "归档构建需开启安全扫描",
                                                                            label: ""
                                                                        })]),
                                                                        default: n(() => [r(e(g), {
                                                                            value: e(a).securityLevel,
                                                                            "onUpdate:value": t[13] || (t[13] = o => e(a).securityLevel = o),
                                                                            placeholder: "请选择安全检查方式",
                                                                            options: J.value,
                                                                            allowClear: "",
                                                                            disabled: C.value
                                                                        }, null, 8, ["value", "options", "disabled"])]),
                                                                        _: 1
                                                                    })) : c("", !0), D.includes(u.value) && e(a).pipelineMode !== "FACTORY" ? (i(),
                                                                        p(e(d), {
                                                                            key: 11,
                                                                            label: "构建参数"
                                                                        }, {
                                                                            default: n(() => [r(e(O), {
                                                                                value: e(a).buildOptions,
                                                                                "onUpdate:value": t[14] || (t[14] = o => e(a).buildOptions = o),
                                                                                placeholder: "填写构建参数",
                                                                                autoSize: {
                                                                                    minRows: 1,
                                                                                    maxRows: 3
                                                                                }
                                                                            }, null, 8, ["value"])]),
                                                                            _: 1
                                                                        })) : c("", !0), r(e(d), {
                                                                            label: "备注"
                                                                        }, {
                                                                            tooltip: n(() => [B("div", {
                                                                                flex: "",
                                                                                "items-center": ""
                                                                            }, [B("div", {
                                                                                "ml-1": "",
                                                                                "i-carbon-renew": "",
                                                                                text: "hover:gray-700 black xs",
                                                                                "hover:cursor-pointer": "",
                                                                                onClick: P
                                                                            })])]),
                                                                            default: n(() => [r(e(O), {
                                                                                value: e(a).remark,
                                                                                "onUpdate:value": t[15] || (t[15] = o => e(a).remark = o),
                                                                                placeholder: "请填写备注",
                                                                                autoSize: {
                                                                                    maxRows: 5
                                                                                }
                                                                            }, null, 8, ["value"])]),
                                                                            _: 1
                                                                        })])
                }
        }
    });
export { ie as _ };
