import{a as e,t,u as n}from"../../../../../lit/index.js";import{n as r}from"../../../../../lit/decorators.js";import{n as i,t as a}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as o}from"../shared/prop-vocabulary.js";import{_ as s,h as c,r as l,s as u}from"../shared/token-scales.js";var d=n`.hr-line{border:none;border-top:var(--border-width-1) solid var(--color-border-container);width:100%;margin:0 auto}.divider{background-color:var(--color-border-default);display:inline-block}`,f=[`horizontal`,`vertical`],p=class extends t{constructor(...e){super(...e),this.orientation=`horizontal`,this.width=`100%`,this.height=`16`,this.thickness=`1`,this.color=``,this.opacity=``}static{this.styles=[d]}willUpdate(e){e.has(`orientation`)&&!o(f,this.orientation)&&(this.orientation=`horizontal`)}render(){let t=l(this.color),n=u(this.opacity);return this.orientation===`vertical`?e`
        <div
          class="divider"
          style="
            width: ${s(this.thickness)||s(`1`)};
            height: ${c(this.height)};
            ${t?`background-color: ${t};`:``}
            ${n?`opacity: ${n};`:``}
          "
        ></div>
      `:e`
      <hr
        class="hr-line"
        style="
          width: ${this.width};
          ${t?`border-top-color: ${t};`:``}
          ${n?`opacity: ${n};`:``}
        "
      />
    `}};a([r({type:String,reflect:!0})],p.prototype,`orientation`,void 0),a([r({type:String})],p.prototype,`width`,void 0),a([r({type:String})],p.prototype,`height`,void 0),a([r({type:String})],p.prototype,`thickness`,void 0),a([r({type:String})],p.prototype,`color`,void 0),a([r({type:String})],p.prototype,`opacity`,void 0),p=a([i(`bd-divider`)],p);export{p as BdDivider};