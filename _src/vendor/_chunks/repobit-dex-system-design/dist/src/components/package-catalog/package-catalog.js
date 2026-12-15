import{n as e,t}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import"../p/p.js";import{t as n}from"../shared/controller.slot.js";import"../h/h.js";import{t as r}from"../shared/ensemble.css.js";import"../button/button.js";import{n as i}from"./package-catalog-item.js";import{a,t as o}from"../../../../../lit/index.js";var s=class extends o{constructor(...e){super(...e),this._slots=new n(this,{slots:[`title`,`description`,`actions`,``]})}static{this.styles=[r,i]}render(){let e=e=>this._slots.has(e);return a`
      <div class="bd-ensemble root">
        <div class="header" ?hidden=${!e(`title`)&&!e(`description`)&&!e(`actions`)}>
          <div class="title" ?hidden=${!e(`title`)}><slot name="title"></slot></div>
          <div class="description" ?hidden=${!e(`description`)}><slot name="description"></slot></div>
          <div class="actions" ?hidden=${!e(`actions`)}><slot name="actions"></slot></div>
        </div>
        <div class="items" ?hidden=${!e(``)}><slot></slot></div>
      </div>
    `}};s=t([e(`bd-package-catalog`)],s);export{s as BdPackageCatalog};