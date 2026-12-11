import{a as e,n as t,t as n,u as r}from"../../../../../lit/index.js";import{n as i,t as a}from"../../../../../lit/decorators.js";import{n as o,t as s}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as c}from"../shared/controller.slot.js";import"../shared/token-scales.js";import{t as l}from"../shared/ensemble.css.js";import"../icons/icon.js";import"../icons/minus.js";import"../icons/plus.js";import"../p/p.js";import"../h/h.js";import"../list/list-item/list-item.js";import"../list/list.js";import"../button/button.js";import"../input/input.js";import"../select/select-option.js";import"../select/select.js";import"./price-calculator-item.js";var u=r`:host{font-family:var(--typography-fontFamily-sans);background:linear-gradient(160deg, var(--color-brand-900) 0%, var(--color-brand-950) 100%);color:var(--color-text-inverse);color-scheme:light;--bd-heading-color:var(--color-text-inverse);--bd-paragraph-color:var(--color-text-inverse);display:block}[hidden]{display:none!important}.layout{gap:var(--spacing-40);padding-block:var(--spacing-64);box-sizing:border-box;grid-template-columns:minmax(0,1fr);display:grid}@media (width>=768px){.layout{gap:var(--spacing-32);grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}@media (width>=992px){.layout{gap:var(--spacing-56);grid-template-columns:minmax(0,3fr) minmax(0,2fr)}}.title ::slotted([slot=title]){--bd-heading-font-size:var(--typography-heading-h1-fontSize);--bd-heading-font-weight:var(--typography-heading-h1-fontWeight);--bd-heading-line-height:var(--typography-heading-h1-lineHeight);--bd-heading-letter-spacing:var(--typography-heading-h1-letterSpacing);--bd-heading-font-family:var(--typography-heading-h1-fontFamily)}.description{margin-block-start:var(--spacing-12)}.description ::slotted(bd-p[slot=description]){--bd-paragraph-font-size:var(--typography-body-large-fontSize);--bd-paragraph-font-weight:var(--typography-body-large-fontWeight);--bd-paragraph-line-height:var(--typography-body-large-lineHeight);--bd-paragraph-letter-spacing:var(--typography-body-large-letterSpacing)}.fields{gap:var(--spacing-24);flex-wrap:wrap;margin-block-start:var(--spacing-40);display:flex}.field{gap:var(--spacing-8);align-content:start;display:grid}.field-label,.modules-label,.addons-label{font-size:var(--typography-label-default-fontSize);font-weight:var(--typography-label-default-fontWeight);line-height:var(--typography-label-default-lineHeight);letter-spacing:var(--typography-label-default-letterSpacing)}.stepper{align-items:center;gap:var(--spacing-8);display:flex}.devices{inline-size:calc(3ch + var(--spacing-48))}.devices,.subscription{color:var(--color-text-primary)}.subscription{min-inline-size:calc(3ch + var(--spacing-64))}.modules-label{margin-block-start:var(--spacing-40)}.modules{margin-block-start:var(--spacing-12)}.addons-label{margin-block-start:var(--spacing-16)}.addons{gap:var(--spacing-16);grid-template-columns:repeat(auto-fill,minmax(min(100%,10rem),1fr));max-inline-size:22rem;margin-block-start:var(--spacing-24);display:grid}.card{gap:var(--spacing-24);padding:var(--card-padding);border:var(--border-width-1) solid var(--color-border-container-inverse);border-radius:var(--card-radius);background:color-mix(in srgb, var(--color-brand-950) 70%, transparent);display:grid;position:relative;overflow:hidden}.badge{inline-size:var(--spacing-80);block-size:var(--spacing-80);padding:var(--spacing-8);box-sizing:border-box;background:var(--status-success-fill);color:var(--status-success-on-fill);clip-path:polygon(0 0,100% 0,0 100%);font-size:var(--typography-label-small-fontSize);font-weight:var(--typography-label-small-fontWeight);line-height:var(--typography-label-small-lineHeight);letter-spacing:var(--typography-label-small-letterSpacing);text-transform:uppercase;position:absolute;inset-block-start:0;inset-inline-start:0}.badge>span{font-size:var(--typography-label-large-fontSize);font-weight:var(--typography-label-large-fontWeight);line-height:var(--typography-label-large-lineHeight);letter-spacing:var(--typography-label-large-letterSpacing);display:block}.line{justify-content:space-between;align-items:end;gap:var(--spacing-16);font-size:var(--typography-label-default-fontSize);font-weight:var(--typography-label-default-fontWeight);line-height:var(--typography-label-default-lineHeight);letter-spacing:var(--typography-label-default-letterSpacing);padding-inline-start:var(--spacing-24);display:flex}.enhancements-label{font-size:var(--typography-label-default-fontSize);font-weight:var(--typography-label-default-fontWeight);line-height:var(--typography-label-default-lineHeight);letter-spacing:var(--typography-label-default-letterSpacing)}.enhancements{gap:var(--spacing-16);margin-block-start:calc(var(--spacing-8) - var(--spacing-24));display:grid}.total{align-items:center;gap:var(--spacing-8) var(--spacing-16);grid-template-columns:minmax(0,1fr) auto;display:grid}.full-price{font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);color:var(--color-text-muted-inverse);grid-column:1/-1;justify-self:end}.total-label{font-size:var(--typography-heading-h4-fontSize);font-weight:var(--typography-heading-h4-fontWeight);line-height:var(--typography-heading-h4-lineHeight);letter-spacing:var(--typography-heading-h4-letterSpacing)}.total-price{font-size:var(--typography-heading-h2-fontSize);font-weight:var(--typography-heading-h2-fontWeight);line-height:var(--typography-heading-h2-lineHeight);letter-spacing:var(--typography-heading-h2-letterSpacing);place-self:start end}.taxes{font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);color:var(--color-text-muted-inverse)}.savings{justify-self:end;gap:var(--spacing-4);padding:var(--spacing-4) var(--spacing-8);border-radius:var(--shape-radius-sm);background:var(--color-surface-inverse);font-size:var(--typography-body-regular-fontSize);font-weight:var(--typography-body-regular-fontWeight);line-height:var(--typography-body-regular-lineHeight);letter-spacing:var(--typography-body-regular-letterSpacing);display:inline-flex}.savings-value{color:var(--status-success-accent)}.footer{font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);color:var(--color-text-muted-inverse);margin-block-start:var(--spacing-16)}`,d=[`title`,`description`,`modules-label`,`modules`,`addons-label`,`addons`,`badge`,`product-name`,`enhancements-label`,`enhancements`,`total-label`,`taxes`,`savings-label`,`cta`,`footer`],f=(e,t)=>{let n=Number.parseInt(String(e),10);return Number.isFinite(n)?n:t},p=class extends n{constructor(...e){super(...e),this.productId=``,this.devices=`1`,this.subscription=`1`,this.minDevices=`1`,this.maxDevices=`100`,this.subscriptions=`1,2,3`,this.decreaseLabel=``,this.increaseLabel=``,this.shadow=!0,this.dataLayerEvent=`info`,this._devices=1,this._subscription=1,this._chosen=/* @__PURE__ */ new Set,this._slots=new c(this,{slots:d,text:[`devices-label`,`subscription-label`]}),this._onItemChange=e=>{let t=e.target;if(t.localName!==`bd-price-calculator-item`||t.parentElement!==this)return;let n=t.productId;if(!n||t.checked===this._chosen.has(n))return;let r=new Set(this._chosen);t.checked?r.add(n):r.delete(n),this._chosen=r,this.renderRoot.querySelector(`input[data-store-set-id="${CSS.escape(n)}"]`)?.click()}}static{this.styles=[l,u]}get _min(){return Math.max(1,f(this.minDevices,1))}get _max(){return Math.max(this._min,f(this.maxDevices,100))}get _subscriptions(){return this.subscriptions.split(`,`).map(e=>e.trim()).filter(Boolean)}get _items(){return[...this.querySelectorAll(`:scope > bd-price-calculator-item`)]}get _addonIds(){return[...new Set(this._items.map(e=>e.productId).filter(Boolean))]}connectedCallback(){super.connectedCallback(),this.addEventListener(`change`,this._onItemChange)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`change`,this._onItemChange)}willUpdate(e){(e.has(`devices`)||e.has(`minDevices`)||e.has(`maxDevices`))&&(this._devices=this._clamp(f(this.devices,this._min))),e.has(`subscription`)&&(this._subscription=f(this.subscription,1)),this.hasUpdated||(this._chosen=new Set(this._items.filter(e=>e.checked).map(e=>e.productId)))}updated(){for(let e of this._items)e.setAttribute(`devices`,String(this._devices)),e.setAttribute(`subscription`,String(this._subscription)),e.checked=this._chosen.has(e.productId)}_clamp(e){return Math.min(this._max,Math.max(this._min,e))}_setDevices(e){this._devices=this._clamp(e)}_onDevicesChange(e){let t=e.target;this._setDevices(f(t.value,this._devices)),t.value=String(this._devices)}_onSubscriptionChange(e){this._subscription=f(e.target.value,this._subscription)}render(){let n=e=>this._slots.has(e),r=String(this._devices),i=String(this._subscription);return e`
      <bd-context ignore-events-parent>
        <bd-product product-id=${this.productId}>
        <bd-option devices=${r} subscription=${i} data-layer-event=${this.dataLayerEvent}>

        <div class="bd-ensemble layout">
          <div class="configure">
            <div class="title" ?hidden=${!n(`title`)}><slot name="title"></slot></div>
            <div class="description" ?hidden=${!n(`description`)}><slot name="description"></slot></div>

            <div class="fields">
              <div class="field">
                <span class="field-label" aria-hidden="true"><slot name="devices-label"></slot></span>
                <div class="stepper">
                  <bd-button
                    appearance="secondary"
                    surface="dark"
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
                    .value=${r}
                    @change=${this._onDevicesChange}
                  ></bd-input>
                  <bd-button
                    appearance="secondary"
                    surface="dark"
                    size="sm"
                    label=${this.increaseLabel}
                    ?disabled=${this._devices>=this._max}
                    @click=${()=>this._setDevices(this._devices+1)}
                  ><bd-icon name="plus"></bd-icon></bd-button>
                </div>
              </div>

              <div class="field">
                <span class="field-label" aria-hidden="true"><slot name="subscription-label"></slot></span>
                <bd-select
                  class="subscription"
                  size="sm"
                  aria-label=${this._slots.text(`subscription-label`)}
                  .value=${i}
                  @change=${this._onSubscriptionChange}
                >
                  ${this._subscriptions.map(t=>e`
                    <bd-select-option value=${t} ?selected=${t===i}>${t}</bd-select-option>
                  `)}
                </bd-select>
              </div>
            </div>

            <div class="modules-label" ?hidden=${!n(`modules-label`)}><slot name="modules-label"></slot></div>
            <div class="modules" ?hidden=${!n(`modules`)}><slot name="modules"></slot></div>
            <div class="addons-label" ?hidden=${!n(`addons-label`)}><slot name="addons-label"></slot></div>
            <div class="addons" ?hidden=${!n(`addons`)}><slot name="addons"></slot></div>
          </div>

          <div class="summary">
            <div class="card">
              <!-- the discount, in the card's corner, only while there is one -->
              <div class="badge" ?hidden=${!n(`badge`)} data-store-render data-store-hide="!it.option.price.discounted">
                <span data-store-render data-store-discount="percentage"></span>
                <slot name="badge"></slot>
              </div>

              <div class="line">
                <span class="product-name" ?hidden=${!n(`product-name`)}><slot name="product-name"></slot></span>
                <!-- the product on its own, without the add-ons: its own
                     option, which the bundle toggles never reach -->
                <bd-context ignore-events-parent>
                  <bd-product product-id=${this.productId}>
                    <bd-option devices=${r} subscription=${i}>
                      <span class="line-price" data-store-render data-store-price="discounted||full"></span>
                    </bd-option>
                  </bd-product>
                </bd-context>
              </div>

              <div class="enhancements-label" ?hidden=${!n(`enhancements-label`)}><slot name="enhancements-label"></slot></div>
              <div class="enhancements" ?hidden=${!n(`enhancements`)}><slot name="enhancements"></slot></div>

              <div class="total">
                <s class="full-price" data-store-render data-store-price="full" data-store-hide="!it.option.price.discounted"></s>
                <span class="total-label" ?hidden=${!n(`total-label`)}><slot name="total-label"></slot></span>
                <span class="total-price" data-store-render data-store-price="discounted||full"></span>
                <span class="taxes" ?hidden=${!n(`taxes`)}><slot name="taxes"></slot></span>
                <span class="savings" ?hidden=${!n(`savings-label`)} data-store-render data-store-hide="!it.option.price.discounted">
                  <slot name="savings-label"></slot>
                  <span class="savings-value" data-store-render data-store-discount="value"></span>
                </span>
              </div>

              <bd-button class="buy" appearance="accent" full-width buy-link><slot name="cta"></slot></bd-button>
            </div>
            <div class="footer" ?hidden=${!n(`footer`)}><slot name="footer"></slot></div>
          </div>
        </div>

        ${this._addonIds.map(t=>e`
          <input
            type="checkbox"
            hidden
            tabindex="-1"
            aria-hidden="true"
            .checked=${this._chosen.has(t)}
            data-store-action
            data-store-set-id=${t}
            data-store-set-bundle
            data-store-event-id=${`addon-${t}`}
          />
        `)}
        ${t}
        </bd-option>
        </bd-product>
      </bd-context>
    `}};s([i({type:String,attribute:`product-id`})],p.prototype,`productId`,void 0),s([i({type:String})],p.prototype,`devices`,void 0),s([i({type:String})],p.prototype,`subscription`,void 0),s([i({type:String,attribute:`min-devices`})],p.prototype,`minDevices`,void 0),s([i({type:String,attribute:`max-devices`})],p.prototype,`maxDevices`,void 0),s([i({type:String})],p.prototype,`subscriptions`,void 0),s([i({type:String,attribute:`decrease-label`})],p.prototype,`decreaseLabel`,void 0),s([i({type:String,attribute:`increase-label`})],p.prototype,`increaseLabel`,void 0),s([i({type:Boolean,reflect:!0})],p.prototype,`shadow`,void 0),s([i({type:String,attribute:`data-layer-event`})],p.prototype,`dataLayerEvent`,void 0),s([a()],p.prototype,`_devices`,void 0),s([a()],p.prototype,`_subscription`,void 0),s([a()],p.prototype,`_chosen`,void 0),p=s([o(`bd-price-calculator`)],p);export{p as BdPriceCalculator};