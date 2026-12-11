import{n as e,t}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as n}from"../shared/prop-vocabulary.js";import{t as r}from"../shared/adopt-styles.js";import"../p/p.js";import{t as i}from"../shared/controller.slot.js";import"../icons/icon.js";import{t as a}from"../shared/ensemble.css.js";import"../icons/minus.js";import"../icons/plus.js";import"../button/button.js";import"../input/input.js";import"../pricing-card/pricing-card.js";import"../shared/token-scales.js";import{a as o,t as s,u as c}from"../../../../../lit/index.js";import{n as l,t as u}from"../../../../../lit/decorators.js";import{t as d}from"../../../../../lit/directives/style-map.js";var f=c`:host{font-family:var(--typography-fontFamily-sans);color:var(--color-text-primary);display:block}:host([hidden]){display:none}[hidden]{display:none!important}.root{gap:var(--spacing-24);display:grid}.controls{gap:var(--spacing-8);justify-items:start;display:grid}:host([align=center]) .controls{text-align:center;justify-items:center}.field{align-items:center;gap:var(--spacing-8) var(--spacing-16);flex-wrap:wrap;display:flex}:host([align=center]) .field{justify-content:center}.field-label{font-family:var(--form-label-default-fontFamily);font-size:var(--form-label-default-fontSize);font-weight:var(--form-label-default-fontWeight);line-height:var(--form-label-default-lineHeight);letter-spacing:var(--form-label-default-letterSpacing);color:var(--form-label-default-color)}.stepper{align-items:center;gap:var(--spacing-8);display:flex}.stepper bd-button{--bd-button-secondary-bg:var(--color-surface-muted);--bd-button-secondary-bg-hover:var(--color-surface-pressed);--bd-button-secondary-bg-active:var(--color-surface-pressed);--bd-button-secondary-text:var(--color-text-primary)}.devices{inline-size:calc(3ch + var(--spacing-48))}.hint{font-family:var(--typography-body-small-fontFamily);font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);color:var(--color-text-secondary)}.track{--bd-pricing-grid-gap:var(--spacing-24);justify-content:center;column-gap:var(--bd-pricing-grid-gap);grid-template-columns:minmax(0,25.625rem);row-gap:0;margin-block-end:calc(-1 * var(--bd-pricing-grid-gap));display:grid}@media (width>=992px){.track{grid-template-columns:repeat(var(--bd-pricing-grid-columns,1), minmax(0, 25.625rem))}}.footer{color:var(--color-text-muted)}:host([align=center]) .footer{text-align:center}.footer ::slotted(bd-p[slot=footer]){--bd-paragraph-font-size:var(--typography-caption-default-fontSize);--bd-paragraph-line-height:var(--typography-caption-default-lineHeight);--bd-paragraph-color:var(--color-text-muted)}`,p=c`bd-pricing-grid :is(bd-context,bd-product,bd-option):has(bd-pricing-card):not(bd-pricing-card *){display:contents}bd-pricing-grid bd-pricing-card:not(bd-pricing-card *){grid-row:span 8;grid-template-rows:subgrid;justify-self:stretch;row-gap:0;margin-block-end:var(--bd-pricing-grid-gap)}`,m=[`devices-label`,`devices-hint`,``,`footer`],h=[`start`,`center`],g=(e,t)=>{let n=Number.parseInt(String(e),10);return Number.isFinite(n)?n:t},_=class extends s{constructor(...e){super(...e),this.devices=`1`,this.minDevices=`1`,this.maxDevices=`100`,this.decreaseLabel=``,this.increaseLabel=``,this.align=`start`,this.shadow=!0,this._devices=1,this._count=0,this._dirty=!1,this._slots=new i(this,{slots:m,text:[`devices-label`]})}static{this.styles=[a,f]}get _min(){return Math.max(1,g(this.minDevices,1))}get _max(){return Math.max(this._min,g(this.maxDevices,100))}connectedCallback(){super.connectedCallback(),r(this,`bd-pricing-grid`,p)}willUpdate(e){e.has(`align`)&&!n(h,this.align)&&(this.align=`start`),(e.has(`devices`)||e.has(`minDevices`)||e.has(`maxDevices`))&&(this._devices=this._clamp(g(this.devices,this._min)))}updated(){this._dirty&&(this._dirty=!1,this.renderRoot.querySelector(`button[data-store-action]`)?.click())}_clamp(e){return Math.min(this._max,Math.max(this._min,e))}_setDevices(e){let t=this._clamp(e);t!==this._devices&&(this._devices=t,this._dirty=!0)}_onDevicesChange(e){let t=e.target;this._setDevices(g(t.value,this._devices)),t.value=String(this._devices)}_onCardsChange(e){this._count=e.target.assignedElements().length}render(){let e=e=>this._slots.has(e),t=e(`devices-label`),n=Math.min(3,Math.max(1,this._count));return o`
      <bd-context ignore-events-parent>
        <div class="bd-ensemble root">
          <div class="controls" ?hidden=${!t&&!e(`devices-hint`)}>
            <div class="field" ?hidden=${!t}>
              <span class="field-label" aria-hidden="true"><slot name="devices-label"></slot></span>
              <div class="stepper">
                <bd-button
                  appearance="secondary"
                  size="sm"
                  label=${this.decreaseLabel}
                  ?disabled=${this._devices<=this._min}
                  @click=${()=>this._setDevices(this._devices-1)}
                ><bd-icon name="minus"></bd-icon></bd-button>
                <bd-input
                  class="devices"
                  type="number"
                  size="sm"
                  inputmode="numeric"
                  aria-label=${this._slots.text(`devices-label`)}
                  .value=${String(this._devices)}
                  @change=${this._onDevicesChange}
                ></bd-input>
                <bd-button
                  appearance="secondary"
                  size="sm"
                  label=${this.increaseLabel}
                  ?disabled=${this._devices>=this._max}
                  @click=${()=>this._setDevices(this._devices+1)}
                ><bd-icon name="plus"></bd-icon></bd-button>
              </div>
            </div>
            <div class="hint" ?hidden=${!e(`devices-hint`)}><slot name="devices-hint"></slot></div>
          </div>

          <div class="track" style=${d({"--bd-pricing-grid-columns":String(n)})}>
            <slot @slotchange=${this._onCardsChange}></slot>
          </div>

          <div class="footer" ?hidden=${!e(`footer`)}><slot name="footer"></slot></div>
        </div>

        <button
          type="button"
          hidden
          tabindex="-1"
          aria-hidden="true"
          data-store-action
          data-store-set-devices=${String(this._devices)}
          data-store-event-id="pricing-grid"
        ></button>
      </bd-context>
    `}};t([l({type:String})],_.prototype,`devices`,void 0),t([l({type:String,attribute:`min-devices`})],_.prototype,`minDevices`,void 0),t([l({type:String,attribute:`max-devices`})],_.prototype,`maxDevices`,void 0),t([l({type:String,attribute:`decrease-label`})],_.prototype,`decreaseLabel`,void 0),t([l({type:String,attribute:`increase-label`})],_.prototype,`increaseLabel`,void 0),t([l({type:String,reflect:!0})],_.prototype,`align`,void 0),t([l({type:Boolean,reflect:!0})],_.prototype,`shadow`,void 0),t([u()],_.prototype,`_devices`,void 0),t([u()],_.prototype,`_count`,void 0),_=t([e(`bd-pricing-grid`)],_);export{_ as BdPricingGrid};