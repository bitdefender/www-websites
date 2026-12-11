import{a as e,n as t,t as n,u as r}from"../../../../../lit/index.js";import{n as i,t as a}from"../../../../../lit/decorators.js";import{n as o,t as s}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as c}from"../shared/adopt-styles.js";import{t as l}from"../shared/controller.slot.js";import"../shared/token-scales.js";import{t as u}from"../shared/ensemble.css.js";import"../icons/icon.js";import"../icons/arrow.js";import"../icons/minus.js";import"../icons/plus.js";import"../icons/arrow-back.js";import"../p/p.js";import"../link/link.js";import"../button/button.js";import{t as d}from"../shared/announcer.js";import"../input/input.js";import{t as f}from"../../../../../lit/directives/style-map.js";import"./product-comparison-item.js";import"../radio/radio.js";import"../radio/radio-group.js";var p=r`:host{font-family:var(--typography-fontFamily-sans);color:var(--color-text-primary);display:block}[hidden]{display:none!important}.root{gap:var(--spacing-24);display:grid}.controls{gap:var(--spacing-16);display:grid}.fields{align-items:start;gap:var(--spacing-24) var(--spacing-48);flex-wrap:wrap;display:flex}.field{gap:var(--spacing-8);align-content:start;display:grid}.field-label{font-family:var(--form-label-default-fontFamily);font-size:var(--form-label-default-fontSize);font-weight:var(--form-label-default-fontWeight);line-height:var(--form-label-default-lineHeight);letter-spacing:var(--form-label-default-letterSpacing);color:var(--form-label-default-color)}.stepper{align-items:center;gap:var(--spacing-8);display:flex}.stepper bd-button{--bd-button-secondary-bg:var(--color-surface-muted);--bd-button-secondary-bg-hover:var(--color-surface-pressed);--bd-button-secondary-bg-active:var(--color-surface-pressed);--bd-button-secondary-text:var(--color-text-primary)}.devices{inline-size:calc(3ch + var(--spacing-48))}.nav{justify-content:end;gap:var(--spacing-8);display:flex}@media (width>=992px){.nav{display:none}}.announcement{clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;margin:-1px;position:absolute;overflow:hidden}.table{border-inline-start:var(--border-width-1) solid var(--color-border-container);grid-template-rows:repeat(5,auto) 1fr auto;grid-template-columns:minmax(0,1fr);display:grid}@media (width>=992px){.table{grid-template-columns:repeat(var(--bd-product-comparison-columns,1), minmax(0, 1fr))}}.features-label{padding:var(--spacing-16) var(--spacing-24);border-inline-end:var(--border-width-1) solid var(--color-border-container);text-align:center;text-transform:uppercase;font-size:var(--typography-label-large-fontSize);font-weight:var(--typography-label-large-fontWeight);line-height:var(--typography-label-large-lineHeight);letter-spacing:var(--typography-label-large-letterSpacing);grid-area:5/1/auto/-1}.footer ::slotted(bd-p[slot=footer]){--bd-paragraph-font-size:var(--typography-caption-default-fontSize);--bd-paragraph-line-height:var(--typography-caption-default-lineHeight);--bd-paragraph-color:var(--color-text-muted)}`,m=r`bd-product-comparison :is(bd-context,bd-product,bd-option):has(bd-product-comparison-item):not(bd-product-comparison-item *){display:contents}bd-product-comparison>bd-radio-group[slot=subscription]::part(options){column-gap:var(--spacing-24);flex-flow:wrap}`,h=[`devices-label`,`subscription`,`hint`,``,`features-label`,`footer`],g=(e,t)=>{let n=Number.parseInt(String(e),10);return Number.isFinite(n)?n:t},_=class extends n{constructor(...e){super(...e),this.devices=`1`,this.minDevices=`1`,this.maxDevices=`100`,this.decreaseLabel=``,this.increaseLabel=``,this.previousLabel=``,this.nextLabel=``,this.shadow=!0,this._devices=1,this._subscription=0,this._index=0,this._dirty=!1,this._announcer=new d(this),this._slots=new l(this,{slots:h,text:[`devices-label`]}),this._onSubscriptionChange=e=>{let t=this._subscriptionGroup;if(!t||!t.contains(e.target))return;let n=g(t.value,this._subscription);n!==this._subscription&&(this._subscription=n,this._dirty=!0)}}static{this.styles=[u,p]}get _min(){return Math.max(1,g(this.minDevices,1))}get _max(){return Math.max(this._min,g(this.maxDevices,100))}get _items(){return[...this.querySelectorAll(`bd-product-comparison-item`)].filter(e=>e.closest(`bd-product-comparison`)===this)}get _subscriptionGroup(){return this.querySelector(`:scope > bd-radio-group[slot="subscription"]`)}connectedCallback(){super.connectedCallback(),c(this,`bd-product-comparison`,m),this.addEventListener(`change`,this._onSubscriptionChange)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`change`,this._onSubscriptionChange)}willUpdate(e){(e.has(`devices`)||e.has(`minDevices`)||e.has(`maxDevices`))&&(this._devices=this._clamp(g(this.devices,this._min))),this.hasUpdated||(this._subscription=g(this._subscriptionGroup?.value,0)),this._index=Math.min(Math.max(0,this._index),Math.max(0,this._items.length-1))}updated(){this._items.forEach((e,t)=>{e.current=t===this._index}),this._dirty&&(this._dirty=!1,this.renderRoot.querySelector(`button[data-store-action]`)?.click())}_clamp(e){return Math.min(this._max,Math.max(this._min,e))}_setDevices(e){let t=this._clamp(e);t!==this._devices&&(this._devices=t,this._dirty=!0)}_onDevicesChange(e){let t=e.target;this._setDevices(g(t.value,this._devices)),t.value=String(this._devices)}_move(e){let t=this._items;this._index=Math.min(t.length-1,Math.max(0,this._index+e));let n=(t[this._index]?.querySelector(`:scope > [slot="title"]`))?.textContent?.replace(/\s+/g,` `).trim();n&&this._announcer.say(n)}render(){let n=e=>this._slots.has(e),r=this._items.length,i=n(`devices-label`),a=n(`subscription`);return e`
      <bd-context ignore-events-parent>
        <div class="bd-ensemble root">
          <div class="controls" ?hidden=${!i&&!a&&!n(`hint`)}>
            <div class="fields">
              <div class="field" ?hidden=${!i}>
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
              <div class="field" ?hidden=${!a}><slot name="subscription"></slot></div>
            </div>
            <div class="hint" ?hidden=${!n(`hint`)}><slot name="hint"></slot></div>
          </div>

          <div class="nav" ?hidden=${r<2}>
            <bd-button
              appearance="secondary"
              size="sm"
              label=${this.previousLabel}
              ?disabled=${this._index<=0}
              @click=${()=>this._move(-1)}
            ><bd-icon name="arrow-back"></bd-icon></bd-button>
            <bd-button
              appearance="secondary"
              size="sm"
              label=${this.nextLabel}
              ?disabled=${this._index>=r-1}
              @click=${()=>this._move(1)}
            ><bd-icon name="arrow"></bd-icon></bd-button>
            <span class="announcement" role="status">${this._announcer.status}</span>
          </div>

          <div class="table" style=${f({"--bd-product-comparison-columns":String(Math.max(1,r))})}>
            <slot @slotchange=${()=>this.requestUpdate()}></slot>
            <div class="features-label" ?hidden=${!n(`features-label`)}><slot name="features-label"></slot></div>
          </div>

          <div class="footer" ?hidden=${!n(`footer`)}><slot name="footer"></slot></div>
        </div>

        <button
          type="button"
          hidden
          tabindex="-1"
          aria-hidden="true"
          data-store-action
          data-store-set-devices=${String(this._devices)}
          data-store-set-subscription=${this._subscription?String(this._subscription):t}
          data-store-event-id="product-comparison"
        ></button>
      </bd-context>
    `}};s([i({type:String})],_.prototype,`devices`,void 0),s([i({type:String,attribute:`min-devices`})],_.prototype,`minDevices`,void 0),s([i({type:String,attribute:`max-devices`})],_.prototype,`maxDevices`,void 0),s([i({type:String,attribute:`decrease-label`})],_.prototype,`decreaseLabel`,void 0),s([i({type:String,attribute:`increase-label`})],_.prototype,`increaseLabel`,void 0),s([i({type:String,attribute:`previous-label`})],_.prototype,`previousLabel`,void 0),s([i({type:String,attribute:`next-label`})],_.prototype,`nextLabel`,void 0),s([i({type:Boolean,reflect:!0})],_.prototype,`shadow`,void 0),s([a()],_.prototype,`_devices`,void 0),s([a()],_.prototype,`_subscription`,void 0),s([a()],_.prototype,`_index`,void 0),_=s([o(`bd-product-comparison`)],_);export{_ as BdProductComparison};