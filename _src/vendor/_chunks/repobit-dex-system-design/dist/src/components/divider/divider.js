import{n as e}from"../../../../../rolldown-runtime.js";import{a as t,t as n,u as r}from"../../../../../lit/index.js";import{n as i}from"../../../../../lit/decorators.js";import{n as a,t as o}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as s}from"../shared/prop-vocabulary.js";import{_ as c,h as l,r as u,s as d}from"../shared/token-scales.js";var f=r`.hr-line{border:none;border-top:var(--border-width-1) solid var(--color-border-container);width:100%;margin:0 auto}.divider{background-color:var(--color-border-default);display:inline-block}`,p=/* @__PURE__ */ e({BdDivider:()=>h}),m=[`horizontal`,`vertical`],h=class extends n{constructor(...e){super(...e),this.orientation=`horizontal`,this.width=`100%`,this.height=`16`,this.thickness=`1`,this.color=``,this.opacity=``}static{this.styles=[f]}willUpdate(e){e.has(`orientation`)&&!s(m,this.orientation)&&(this.orientation=`horizontal`)}render(){let e=u(this.color),n=d(this.opacity);return this.orientation===`vertical`?t`
        <div
          class="divider"
          style="
            width: ${c(this.thickness)||c(`1`)};
            height: ${l(this.height)};
            ${e?`background-color: ${e};`:``}
            ${n?`opacity: ${n};`:``}
          "
        ></div>
      `:t`
      <hr
        class="hr-line"
        style="
          width: ${this.width};
          ${e?`border-top-color: ${e};`:``}
          ${n?`opacity: ${n};`:``}
        "
      />
    `}};o([i({type:String,reflect:!0})],h.prototype,`orientation`,void 0),o([i({type:String})],h.prototype,`width`,void 0),o([i({type:String})],h.prototype,`height`,void 0),o([i({type:String})],h.prototype,`thickness`,void 0),o([i({type:String})],h.prototype,`color`,void 0),o([i({type:String})],h.prototype,`opacity`,void 0),h=o([a(`bd-divider`)],h);export{p as t};