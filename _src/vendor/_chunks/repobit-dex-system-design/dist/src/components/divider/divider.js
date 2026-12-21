import{n as e}from"../../../../../rolldown-runtime.js";import{_ as t,h as n,r,s as i}from"../shared/token-scales.js";import{n as a,t as o}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as s}from"../shared/prop-vocabulary.js";import{a as c,t as l,u}from"../../../../../lit/index.js";import{n as d}from"../../../../../lit/decorators.js";var f=u`.hr-line{border:none;border-top:var(--border-width-1) solid var(--color-border-container);width:100%;margin:0 auto}.divider{background-color:var(--color-border-default);display:inline-block}`,p=/* @__PURE__ */ e({BdDivider:()=>h}),m=[`horizontal`,`vertical`],h=class extends l{constructor(...e){super(...e),this.orientation=`horizontal`,this.width=`100%`,this.height=`16`,this.thickness=`1`,this.color=``,this.opacity=``}static{this.styles=[f]}willUpdate(e){e.has(`orientation`)&&!s(m,this.orientation)&&(this.orientation=`horizontal`)}render(){let e=r(this.color),a=i(this.opacity);return this.orientation===`vertical`?c`
        <div
          class="divider"
          style="
            width: ${t(this.thickness)||t(`1`)};
            height: ${n(this.height)};
            ${e?`background-color: ${e};`:``}
            ${a?`opacity: ${a};`:``}
          "
        ></div>
      `:c`
      <hr
        class="hr-line"
        style="
          width: ${this.width};
          ${e?`border-top-color: ${e};`:``}
          ${a?`opacity: ${a};`:``}
        "
      />
    `}};o([d({type:String,reflect:!0})],h.prototype,`orientation`,void 0),o([d({type:String})],h.prototype,`width`,void 0),o([d({type:String})],h.prototype,`height`,void 0),o([d({type:String})],h.prototype,`thickness`,void 0),o([d({type:String})],h.prototype,`color`,void 0),o([d({type:String})],h.prototype,`opacity`,void 0),h=o([a(`bd-divider`)],h);export{p as t};