import{a as e,n as t,t as n}from"../../../../../lit/index.js";import{n as r}from"../../../../../lit/decorators.js";import{n as i,t as a}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as o}from"../shared/prop-vocabulary.js";import{t as s}from"../shared/controller.slot.js";import{t as c}from"./stat-highlight.js";var l=[`info`,`warning`],u=[`tile`,`card`],d=class extends n{constructor(...e){super(...e),this.label=``,this.variant=`info`,this.appearance=`tile`,this._slots=new s(this,{slots:[`value`,`media`,`caption`],text:[`value`,`caption`]})}static{this.styles=[c]}willUpdate(e){e.has(`variant`)&&!o(l,this.variant)&&(this.variant=`info`),e.has(`appearance`)&&!o(u,this.appearance)&&(this.appearance=`tile`)}render(){let n=e=>this._slots.has(e),r=!!this.label,i=[`value`,`caption`].filter(n);return e`
      <div
        class="tile"
        role="group"
        aria-label=${r?`${this.label} ${this._slots.text(`caption`)}`.trim():t}
        aria-labelledby=${!r&&i.length?i.join(` `):t}
      >
        <div class="head" ?hidden=${!n(`value`)&&!n(`media`)}>
          <p class="value" id="value" aria-hidden=${r?`true`:t} ?hidden=${!n(`value`)}><slot name="value"></slot></p>
          <div class="media" ?hidden=${!n(`media`)}><slot name="media"></slot></div>
        </div>
        <p class="caption" id="caption" aria-hidden=${r?`true`:t} ?hidden=${!n(`caption`)}><slot name="caption"></slot></p>
      </div>
    `}};a([r({type:String,attribute:`label`})],d.prototype,`label`,void 0),a([r({type:String,reflect:!0,attribute:`variant`})],d.prototype,`variant`,void 0),a([r({type:String,reflect:!0,attribute:`appearance`})],d.prototype,`appearance`,void 0),d=a([i(`bd-stat`)],d);export{d as BdStat,u as STAT_APPEARANCES,l as STAT_VARIANTS};