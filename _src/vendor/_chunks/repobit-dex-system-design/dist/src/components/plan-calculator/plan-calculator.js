import{a as e,t,u as n}from"../../../../../lit/index.js";import{n as r,t as i}from"../../../../../lit/decorators.js";import{n as a,t as o}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as s}from"../shared/controller.slot.js";import"../shared/token-scales.js";import{t as c}from"../shared/ensemble.css.js";import"../icons/icon.js";import"../icons/minus.js";import"../icons/plus.js";import{t as l}from"../shared/controller.observer.js";import"../h/h.js";import"../list/list-item/list-item.js";import"../list/list.js";import"../button/button.js";import"../checkbox/checkbox.js";import"../input/input.js";import"./plan-calculator-item.js";var u=n`:host{font-family:var(--typography-fontFamily-sans);color:var(--color-text-primary);display:block}[hidden]{display:none!important}.layout{gap:var(--spacing-28);padding-block:var(--spacing-48);grid-template-columns:minmax(0,1fr);align-items:center;display:grid}@media (width>=768px){.layout{gap:var(--spacing-16);grid-template-columns:minmax(0,2fr) minmax(0,1fr)}}.title{margin-block-end:var(--spacing-12)}.title ::slotted(bd-h[slot=title]){--bd-heading-font-size:var(--typography-heading-h3-fontSize);--bd-heading-font-weight:var(--typography-heading-h3-fontWeight);--bd-heading-line-height:var(--typography-heading-h3-lineHeight);--bd-heading-letter-spacing:var(--typography-heading-h3-letterSpacing);--bd-heading-font-family:var(--typography-heading-h3-fontFamily)}.steps{margin:0;padding:0;list-style:none}.step{gap:var(--spacing-12);min-block-size:var(--spacing-36);justify-items:start;padding-block-end:var(--spacing-40);padding-inline-start:calc(var(--spacing-36) + var(--spacing-36));display:grid;position:relative}.step:last-child,.step:has(+.step[hidden]){padding-block-end:0}.step:before{content:"";box-sizing:border-box;inline-size:var(--spacing-36);block-size:var(--spacing-36);border:var(--border-width-1) solid var(--color-action-primary);border-radius:var(--radius-full);background:radial-gradient(circle, var(--color-action-primary) 0 28%, var(--color-surface-default) 32%);position:absolute;inset-block-start:0;inset-inline-start:0}.step:not(:last-child):not(:has(+.step[hidden])):after{content:"";inset-block:var(--spacing-36) 0;border-inline-start:var(--border-width-1) solid var(--color-border-strong);position:absolute;inset-inline-start:calc(var(--spacing-36) / 2)}.step-label{font-size:var(--typography-label-large-fontSize);font-weight:var(--typography-label-large-fontWeight);line-height:var(--typography-label-large-lineHeight);letter-spacing:var(--typography-label-large-letterSpacing);padding-block-start:var(--spacing-6)}.note{font-size:var(--typography-body-large-fontSize);font-weight:var(--typography-body-large-fontWeight);line-height:var(--typography-body-large-lineHeight);letter-spacing:var(--typography-body-large-letterSpacing);padding-block-start:var(--spacing-4)}.stepper{align-items:center;gap:var(--spacing-8);display:flex}.devices{inline-size:calc(3ch + var(--spacing-48))}.hint{font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);color:var(--color-text-secondary)}.subscriptions{gap:var(--spacing-20) var(--spacing-16);flex-wrap:wrap;margin-block-start:var(--spacing-8);display:flex}@media (width>=768px){.subscriptions{column-gap:var(--spacing-56)}}.card{gap:var(--spacing-28);box-sizing:border-box;inline-size:100%;max-inline-size:25rem;padding:var(--card-padding-compact);border:var(--border-width-1) solid var(--color-border-brand);border-radius:var(--card-radius);background:var(--color-surface-default);justify-self:end;display:grid}@media (width>=768px){.card{justify-self:stretch}}.summary-title ::slotted(bd-h[slot=summary-title]){--bd-heading-font-size:var(--typography-heading-h5-fontSize);--bd-heading-font-weight:var(--typography-heading-h5-fontWeight);--bd-heading-line-height:var(--typography-heading-h5-lineHeight);--bd-heading-letter-spacing:var(--typography-heading-h5-letterSpacing);--bd-heading-font-family:var(--typography-heading-h5-fontFamily)}.plan{justify-content:space-between;align-items:center;gap:var(--spacing-8) var(--spacing-16);flex-wrap:wrap;display:flex}.plan-label,.price-label{font-size:var(--typography-body-regular-fontSize);font-weight:var(--typography-body-regular-fontWeight);line-height:var(--typography-body-regular-lineHeight);letter-spacing:var(--typography-body-regular-letterSpacing)}.plan-value{font-size:var(--typography-body-large-fontSize);font-weight:var(--typography-body-large-fontWeight);line-height:var(--typography-body-large-lineHeight);letter-spacing:var(--typography-body-large-letterSpacing)}.items,.addons{gap:var(--spacing-16);display:grid}.price{justify-content:space-between;align-items:flex-start;gap:var(--spacing-8) var(--spacing-16);flex-wrap:wrap;display:flex}.price-value{gap:var(--spacing-8);justify-items:stretch;display:grid}.price-figures{justify-content:space-between;align-items:center;gap:var(--spacing-4) var(--spacing-16);flex-wrap:wrap;display:flex}.full-price{font-size:var(--typography-body-regular-fontSize);font-weight:var(--typography-body-regular-fontWeight);line-height:var(--typography-body-regular-lineHeight);letter-spacing:var(--typography-body-regular-letterSpacing);color:var(--color-text-muted)}.final-price{font-size:var(--typography-heading-h3-fontSize);font-weight:var(--typography-heading-h3-fontWeight);line-height:var(--typography-heading-h3-lineHeight);letter-spacing:var(--typography-heading-h3-letterSpacing);font-variant-numeric:tabular-nums}.savings{justify-content:center;gap:var(--spacing-4);padding:var(--spacing-2) var(--spacing-8);border-radius:var(--shape-radius-sm);background:var(--status-success-surface);color:var(--status-success-text);font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);display:flex}`,d=[`title`,`devices-hint`,`note`,`summary-title`,`plan-label`,`plan`,`includes`,`addons`,`price-label`,`savings-label`,`cta`],f=[`ArrowUp`,`ArrowLeft`],p=[`ArrowDown`,`ArrowRight`],m=(e,t)=>{let n=Number.parseInt(String(e),10);return Number.isFinite(n)?n:t},h=class extends t{constructor(...e){super(...e),this.productId=``,this.devices=`1`,this.subscription=`1`,this.minDevices=`1`,this.maxDevices=`100`,this.decreaseLabel=``,this.increaseLabel=``,this.shadow=!0,this.dataLayerEvent=`info`,this._devices=1,this._subscription=`1`,this._chosen=/* @__PURE__ */ new Set,this._slots=new s(this,{slots:d,text:[`devices-label`,`subscription-label`]}),this._plan=new l(this,()=>new MutationObserver(()=>this._fill()),e=>e.observe(this,{childList:!0,subtree:!0})),this._onChildChange=e=>{let t=e.target;if(t.parentElement===this){if(t.localName===`bd-plan-calculator-item`)this._choose(t);else if(t.localName===`bd-checkbox`&&t.slot===`addons`){let e=t.getAttribute(`value`)??``,n=t.checked;if(!e||n===this._chosen.has(e))return;let r=new Set(this._chosen);n?r.add(e):r.delete(e),this._chosen=r,this.renderRoot.querySelector(`input[data-store-set-id="${CSS.escape(e)}"]`)?.click()}}},this._onKeyDown=e=>{let t=e.composedPath().find(e=>e.localName===`bd-plan-calculator-item`);if(!t||t.parentElement!==this)return;let n=getComputedStyle(this).direction===`rtl`,r=(e=>n&&e===`ArrowLeft`?`ArrowRight`:n&&e===`ArrowRight`?`ArrowLeft`:e)(e.key),i=p.includes(r)?1:f.includes(r)?-1:0;if(!i)return;e.preventDefault();let a=this._items,o=a[(a.indexOf(t)+i+a.length)%a.length];o&&this._choose(o,!0)}}static{this.styles=[c,u]}get _min(){return Math.max(1,m(this.minDevices,1))}get _max(){return Math.max(this._min,m(this.maxDevices,100))}get _items(){return[...this.querySelectorAll(`:scope > bd-plan-calculator-item`)]}get _addons(){return[...this.querySelectorAll(`:scope > bd-checkbox[slot="addons"]`)].filter(e=>!!e.getAttribute(`value`))}get _addonIds(){return[...new Set(this._addons.map(e=>e.getAttribute(`value`)??``).filter(Boolean))]}connectedCallback(){super.connectedCallback(),this.addEventListener(`change`,this._onChildChange),this.addEventListener(`keydown`,this._onKeyDown)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`change`,this._onChildChange),this.removeEventListener(`keydown`,this._onKeyDown)}willUpdate(e){(e.has(`devices`)||e.has(`minDevices`)||e.has(`maxDevices`))&&(this._devices=this._clamp(m(this.devices,this._min))),e.has(`subscription`)&&(this._subscription=this.subscription),this.hasUpdated||(this._chosen=new Set(this._addons.filter(e=>e.hasAttribute(`checked`)).map(e=>e.getAttribute(`value`)??``)))}updated(){let e=this._items,t=e.some(e=>e.subscription===this._subscription)?this._subscription:e[0]?.subscription;for(let n of e)n.productId=this.productId,n.devices=String(this._devices),n.checked=n.subscription===t;this._fill()}_clamp(e){return Math.min(this._max,Math.max(this._min,e))}_setDevices(e){this._devices=this._clamp(e)}_onDevicesChange(e){let t=e.target;this._setDevices(m(t.value,this._devices)),t.value=String(this._devices)}_fill(){let e={devices:this._devices,years:m(this._subscription,1)};for(let t of this.querySelectorAll(`[data-calc], [data-calc-one], [data-calc-other]`)){if(t.closest(`bd-plan-calculator`)!==this)continue;let{calc:n,calcOne:r,calcOther:i}=t.dataset;if(n===`devices`||n===`years`){let r=String(e[n]);t.textContent!==r&&(t.textContent=r)}(r===`devices`||r===`years`)&&(t.hidden=e[r]!==1),(i===`devices`||i===`years`)&&(t.hidden=e[i]===1)}}_choose(e,t=!1){this._subscription=e.subscription,t&&this.updateComplete.then(()=>e.updateComplete).then(()=>e.focus())}render(){let t=e=>this._slots.has(e),n=String(this._devices),r=this._subscription;return e`
      <bd-context ignore-events-parent>
        <bd-product product-id=${this.productId}>
        <bd-option devices=${n} subscription=${r} data-layer-event=${this.dataLayerEvent}>

        <div class="bd-ensemble layout">
          <div class="configure">
            <div class="title" ?hidden=${!t(`title`)}><slot name="title"></slot></div>

            <ol class="steps">
              <li class="step">
                <span class="step-label" aria-hidden="true"><slot name="devices-label"></slot></span>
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
                    .value=${n}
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
                <span class="hint" ?hidden=${!t(`devices-hint`)}><slot name="devices-hint"></slot></span>
              </li>

              <li class="step">
                <span class="step-label" id="subscription-label"><slot name="subscription-label"></slot></span>
                <div class="subscriptions" role="radiogroup" aria-labelledby="subscription-label">
                  <slot></slot>
                </div>
              </li>

              <li class="step" ?hidden=${!t(`note`)}>
                <span class="note"><slot name="note"></slot></span>
              </li>
            </ol>
          </div>

          <div class="card">
            <div class="summary-title" ?hidden=${!t(`summary-title`)}><slot name="summary-title"></slot></div>

            <div class="plan">
              <span class="plan-label" ?hidden=${!t(`plan-label`)}><slot name="plan-label"></slot></span>
              <span class="plan-value" ?hidden=${!t(`plan`)}><slot name="plan"></slot></span>
            </div>

            <div class="items" ?hidden=${!t(`includes`)&&!t(`addons`)}>
              <div class="includes" ?hidden=${!t(`includes`)}><slot name="includes"></slot></div>
              <div class="addons" ?hidden=${!t(`addons`)}><slot name="addons"></slot></div>
            </div>

            <div class="price">
              <span class="price-label" ?hidden=${!t(`price-label`)}><slot name="price-label"></slot></span>
              <div class="price-value">
                <div class="price-figures">
                  <s class="full-price" data-store-render data-store-price="full" data-store-hide="!it.option.price.discounted"></s>
                  <span class="final-price" data-store-render data-store-price="discounted||full"></span>
                </div>
                <span class="savings" ?hidden=${!t(`savings-label`)} data-store-render data-store-hide="!it.option.price.discounted">
                  <slot name="savings-label"></slot>
                  <span data-store-render data-store-discount="percentage"></span>
                </span>
              </div>
            </div>

            <bd-button class="buy" appearance="accent" full-width buy-link><slot name="cta"></slot></bd-button>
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
        </bd-option>
        </bd-product>
      </bd-context>
    `}};o([r({type:String,attribute:`product-id`})],h.prototype,`productId`,void 0),o([r({type:String})],h.prototype,`devices`,void 0),o([r({type:String})],h.prototype,`subscription`,void 0),o([r({type:String,attribute:`min-devices`})],h.prototype,`minDevices`,void 0),o([r({type:String,attribute:`max-devices`})],h.prototype,`maxDevices`,void 0),o([r({type:String,attribute:`decrease-label`})],h.prototype,`decreaseLabel`,void 0),o([r({type:String,attribute:`increase-label`})],h.prototype,`increaseLabel`,void 0),o([r({type:Boolean,reflect:!0})],h.prototype,`shadow`,void 0),o([r({type:String,attribute:`data-layer-event`})],h.prototype,`dataLayerEvent`,void 0),o([i()],h.prototype,`_devices`,void 0),o([i()],h.prototype,`_subscription`,void 0),o([i()],h.prototype,`_chosen`,void 0),h=o([a(`bd-plan-calculator`)],h);export{h as BdPlanCalculator};