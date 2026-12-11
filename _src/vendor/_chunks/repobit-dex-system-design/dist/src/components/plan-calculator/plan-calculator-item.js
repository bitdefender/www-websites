import{a as e,n as t,t as n,u as r}from"../../../../../lit/index.js";import{n as i}from"../../../../../lit/decorators.js";import{n as a,t as o}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as s}from"../shared/controller.slot.js";var c=r`:host{font-family:var(--typography-fontFamily-sans);color:var(--color-text-primary);display:block}.item{gap:var(--spacing-12);cursor:pointer;align-content:start;display:grid}.option{align-items:center;gap:var(--spacing-12);cursor:pointer;font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);display:flex;position:relative}input{opacity:0;cursor:pointer;margin:0;position:absolute;inset:0}.bubble{box-sizing:border-box;inline-size:var(--dimension-24);block-size:var(--dimension-24);border:var(--border-width-2) solid var(--color-action-primary);border-radius:var(--radius-full);background:var(--color-surface-default);flex:none}:host([checked]) .bubble{background:radial-gradient(circle, var(--color-action-primary) 0 45%, var(--color-surface-default) 50%)}input:focus-visible+.bubble{outline:var(--border-width-2) solid transparent;outline-offset:var(--focus-outline-offset);box-shadow:var(--focus-outline-traditional)}.badge{justify-content:center;justify-self:start;gap:var(--spacing-4);padding:var(--spacing-2) var(--spacing-8);border-radius:var(--shape-radius-sm);background:var(--status-success-surface);color:var(--status-success-text);font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing);flex-wrap:wrap;display:inline-flex}`,l=class extends n{constructor(...e){super(...e),this.subscription=``,this.checked=!1,this.productId=``,this.devices=``,this.shadow=!0,this._slots=new s(this,{slots:[``,`badge`]})}static{this.styles=[c]}static{this.shadowRootOptions={...n.shadowRootOptions,delegatesFocus:!0}}_onChange(e){e.stopPropagation(),e.target.checked&&(this.checked=!0,this.dispatchEvent(new Event(`change`,{bubbles:!0})))}_renderBadge(){return!this.productId||!this.devices||!this.subscription||!this._slots.has(`badge`)?t:e`
      <bd-context ignore-events-parent>
        <bd-product product-id=${this.productId}>
          <bd-option devices=${this.devices} subscription=${this.subscription}>
            <span class="badge" data-store-render data-store-hide="!it.option.price.discounted">
              <slot name="badge"></slot>
              <span data-store-render data-store-discount="percentage"></span>
            </span>
          </bd-option>
        </bd-product>
      </bd-context>
    `}render(){return e`
      <!-- the whole item is the radio's label, so a press on the saving
           picks the length too, and the saving is part of its name -->
      <label class="item">
        <span class="option">
          <input
            type="radio"
            .checked=${this.checked}
            tabindex=${this.checked?`0`:`-1`}
            @change=${this._onChange}
          />
          <span class="bubble" aria-hidden="true"></span>
          <span class="words"><slot></slot></span>
        </span>
        ${this._renderBadge()}
      </label>
    `}};o([i({type:String})],l.prototype,`subscription`,void 0),o([i({type:Boolean,reflect:!0})],l.prototype,`checked`,void 0),o([i({type:String,attribute:`product-id`})],l.prototype,`productId`,void 0),o([i({type:String})],l.prototype,`devices`,void 0),o([i({type:Boolean,reflect:!0})],l.prototype,`shadow`,void 0),l=o([a(`bd-plan-calculator-item`)],l);export{l as BdPlanCalculatorItem};