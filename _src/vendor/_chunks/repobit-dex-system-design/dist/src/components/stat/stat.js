import{n as e,t}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as n}from"../shared/prop-vocabulary.js";import{t as r}from"../shared/controller.slot.js";import{n as i}from"./stat-highlight.js";import{a,n as o,t as s}from"../../../../../lit/index.js";import{n as c}from"../../../../../lit/decorators.js";var l=[`info`,`warning`],u=class extends s{constructor(...e){super(...e),this.label=``,this.variant=`info`,this._slots=new r(this,{slots:[`value`,`media`,`caption`],text:[`value`,`caption`]})}static{this.styles=[i]}willUpdate(e){e.has(`variant`)&&!n(l,this.variant)&&(this.variant=`info`)}render(){let e=e=>this._slots.has(e),t=!!this.label,n=[`value`,`caption`].filter(e);return a`
      <div
        class="tile"
        role="group"
        aria-label=${t?`${this.label} ${this._slots.text(`caption`)}`.trim():o}
        aria-labelledby=${!t&&n.length?n.join(` `):o}
      >
        <div class="head" ?hidden=${!e(`value`)&&!e(`media`)}>
          <p class="value" id="value" aria-hidden=${t?`true`:o} ?hidden=${!e(`value`)}><slot name="value"></slot></p>
          <div class="media" ?hidden=${!e(`media`)}><slot name="media"></slot></div>
        </div>
        <p class="caption" id="caption" aria-hidden=${t?`true`:o} ?hidden=${!e(`caption`)}><slot name="caption"></slot></p>
      </div>
    `}};t([c({type:String,attribute:`label`})],u.prototype,`label`,void 0),t([c({type:String,reflect:!0,attribute:`variant`})],u.prototype,`variant`,void 0),u=t([e(`bd-stat`)],u);export{u as BdStat,l as STAT_VARIANTS};