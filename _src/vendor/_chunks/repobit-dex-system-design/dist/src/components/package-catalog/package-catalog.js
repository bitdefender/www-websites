import{a as e,t}from"../../../../../lit/index.js";import{n,t as r}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as i}from"../shared/controller.slot.js";import{t as a}from"../shared/ensemble.css.js";import"../p/p.js";import"../h/h.js";import"../button/button.js";import{t as o}from"./package-catalog-item.js";var s=class extends t{constructor(...e){super(...e),this._slots=new i(this,{slots:[`title`,`description`,`actions`,``]})}static{this.styles=[a,o]}render(){let t=e=>this._slots.has(e);return e`
      <div class="bd-ensemble root">
        <div class="header" ?hidden=${!t(`title`)&&!t(`description`)&&!t(`actions`)}>
          <div class="title" ?hidden=${!t(`title`)}><slot name="title"></slot></div>
          <div class="description" ?hidden=${!t(`description`)}><slot name="description"></slot></div>
          <div class="actions" ?hidden=${!t(`actions`)}><slot name="actions"></slot></div>
        </div>
        <div class="items" ?hidden=${!t(``)}><slot></slot></div>
      </div>
    `}};s=r([n(`bd-package-catalog`)],s);export{s as BdPackageCatalog};