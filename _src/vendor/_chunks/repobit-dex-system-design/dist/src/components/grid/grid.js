import{n as e}from"../../../../../rolldown-runtime.js";import{t}from"../shared/token-scales.js";import{n,t as r}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{a as i,t as a,u as o}from"../../../../../lit/index.js";import{n as s}from"../../../../../lit/decorators.js";var c=o`:host{display:block}.grid{--grid-cols-active:var(--grid-cols);--grid-gap-active:var(--grid-gap,var(--spacing-24));grid-template-columns:repeat(var(--grid-cols-active), 1fr);place-items:stretch start;gap:var(--grid-gap-active);display:grid}@media (width>=576px){.grid{--grid-cols-active:var(--grid-cols-sm);--grid-gap-active:var(--grid-gap-sm,var(--spacing-24))}}@media (width>=768px){.grid{--grid-cols-active:var(--grid-cols-md);--grid-gap-active:var(--grid-gap-md,var(--spacing-24))}}@media (width>=992px){.grid{--grid-cols-active:var(--grid-cols-lg);--grid-gap-active:var(--grid-gap-lg,var(--spacing-24))}}.grid.grid--fit{grid-template-columns:repeat(auto-fill, minmax(min(100%, max(var(--grid-min-col-width), (100% - var(--grid-cols-active) * var(--grid-gap-active)) / var(--grid-cols-active))), 1fr))}.grid.grid--cap{grid-template-columns:repeat(var(--grid-cols-active), minmax(0, var(--grid-max-col-width)));justify-content:center}.grid--rows{row-gap:0;margin-block-end:calc(-1 * var(--grid-gap-active))}.grid--rows ::slotted(*){grid-template-rows:subgrid;grid-row:span var(--grid-item-rows);justify-self:stretch;margin-block-end:var(--grid-gap-active);display:grid}`,l=/* @__PURE__ */ e({}),u=class extends a{constructor(...e){super(...e),this.cols=1,this.colsSm=1,this.colsMd=2,this.colsLg=3,this.gap=`md`,this.gapSm=``,this.gapMd=``,this.gapLg=``,this.align=`stretch`,this.justify=`start`,this.padding=`none`,this.minColWidth=0,this.maxColWidth=0,this.itemRows=0}static{this.styles=[c]}render(){return i`
      <div
        class="grid ${this.minColWidth>0?`grid--fit`:``} ${this.maxColWidth>0?`grid--cap`:``} ${this.itemRows>0?`grid--rows`:``}"
        style="
          --grid-cols: ${this.cols};
          --grid-cols-sm: ${this.colsSm};
          --grid-cols-md: ${this.colsMd};
          --grid-cols-lg: ${this.colsLg};
          ${t(this.gap)?`--grid-gap: ${t(this.gap)};`:``}
          --grid-gap-sm: ${t(this.gapSm)||`var(--grid-gap)`};
          --grid-gap-md: ${t(this.gapMd)||`var(--grid-gap-sm)`};
          --grid-gap-lg: ${t(this.gapLg)||`var(--grid-gap-md)`};
          align-items: ${this.align};
          justify-items: ${this.justify};
          padding: ${t(this.padding)};
          ${this.minColWidth>0?`--grid-min-col-width: ${this.minColWidth/16}rem;`:``}
          ${this.maxColWidth>0?`--grid-max-col-width: ${this.maxColWidth/16}rem;`:``}
          ${this.itemRows>0?`--grid-item-rows: ${Math.round(this.itemRows)};`:``}
        "
      >
        <slot></slot>
      </div>
    `}};r([s({type:Number})],u.prototype,`cols`,void 0),r([s({type:Number,attribute:`cols-sm`})],u.prototype,`colsSm`,void 0),r([s({type:Number,attribute:`cols-md`})],u.prototype,`colsMd`,void 0),r([s({type:Number,attribute:`cols-lg`})],u.prototype,`colsLg`,void 0),r([s({type:String})],u.prototype,`gap`,void 0),r([s({type:String,attribute:`gap-sm`})],u.prototype,`gapSm`,void 0),r([s({type:String,attribute:`gap-md`})],u.prototype,`gapMd`,void 0),r([s({type:String,attribute:`gap-lg`})],u.prototype,`gapLg`,void 0),r([s({type:String})],u.prototype,`align`,void 0),r([s({type:String})],u.prototype,`justify`,void 0),r([s({type:String})],u.prototype,`padding`,void 0),r([s({type:Number,attribute:`min-col-width`})],u.prototype,`minColWidth`,void 0),r([s({type:Number,attribute:`max-col-width`})],u.prototype,`maxColWidth`,void 0),r([s({type:Number,attribute:`item-rows`})],u.prototype,`itemRows`,void 0),u=r([n(`bd-grid`)],u);export{l as t};