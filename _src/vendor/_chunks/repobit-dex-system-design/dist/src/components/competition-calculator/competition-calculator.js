import{a as e,t,u as n}from"../../../../../lit/index.js";import{n as r,t as i}from"../../../../../lit/decorators.js";import{n as a,t as o}from"../../_bundled/oxc-project_runtime/helpers/esm/decorate.js";import"../../tokens/tokens.js";import{t as s}from"../shared/flat-text.js";import{t as c}from"../shared/controller.slot.js";import"../shared/token-scales.js";import{t as l}from"../shared/ensemble.css.js";import{t as u}from"../shared/controller.observer.js";import"../button/button.js";import"../input/input.js";import"../select/select-option.js";import"../select/select.js";var d=n`:host{font-family:var(--typography-fontFamily-sans);display:block}[hidden]{display:none!important}.panel{color-scheme:light;gap:var(--spacing-24);padding:var(--spacing-24);border-radius:var(--shape-radius-lg);background:var(--color-brand-950);color:var(--color-text-inverse);display:grid}@media (width>=768px){.panel{padding:var(--spacing-32)}}@media (width>=992px){.panel{gap:var(--spacing-48);padding:var(--spacing-56)}}.controls{gap:var(--spacing-20);grid-template-columns:minmax(0,1fr);display:grid}@media (width>=768px){.controls{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}}.field{gap:var(--spacing-12);align-content:start;display:grid}.field-label{font-size:var(--typography-label-default-fontSize);font-weight:var(--typography-label-default-fontWeight);line-height:var(--typography-label-default-lineHeight);letter-spacing:var(--typography-label-default-letterSpacing);text-transform:uppercase}.count,.period-select{color:var(--color-text-primary)}.range{inline-size:100%;accent-color:var(--color-action-primary);cursor:pointer;margin:0}.range:focus-visible{outline:var(--border-width-2) solid transparent;outline-offset:var(--focus-outline-offset);box-shadow:var(--focus-outline-traditional-inverse);border-radius:var(--focus-outline-radius)}.presets{gap:var(--spacing-8);flex-wrap:wrap;display:flex}.preset{font:inherit;font-size:var(--typography-label-small-fontSize);font-weight:var(--typography-label-small-fontWeight);line-height:var(--typography-label-small-lineHeight);letter-spacing:var(--typography-label-small-letterSpacing);padding:var(--spacing-2) var(--spacing-12);border:var(--border-width-1) solid var(--color-border-container-inverse);border-radius:var(--shape-radius-md);color:var(--color-text-inverse);cursor:pointer;transition:background-color var(--transition-duration-fast) var(--transition-easing-ease);background:0 0}.preset:hover,.preset[aria-pressed=true]{background:var(--color-action-primary);border-color:var(--color-action-primary);color:var(--color-brand-on-fill)}.preset:focus-visible{outline:var(--border-width-2) solid transparent;outline-offset:var(--focus-outline-offset);box-shadow:var(--focus-outline-traditional-inverse)}@media (prefers-reduced-motion:reduce){.preset{transition:none}}.results{gap:var(--spacing-20);grid-template-columns:minmax(0,1fr);display:grid}@media (width>=768px){.results{grid-template-rows:auto auto auto;grid-template-columns:minmax(0,3fr) minmax(0,3fr) minmax(0,4fr)}.result{grid-row:span 3;grid-template-rows:subgrid}}.result{gap:var(--spacing-12);padding:var(--spacing-16) var(--spacing-20);border:var(--border-width-1) solid var(--color-border-container-inverse);border-radius:var(--shape-radius-lg);background:color-mix(in srgb, var(--color-text-inverse) 5%, transparent);align-content:start;display:grid}.result.savings{border-color:var(--color-surface-brand);background:var(--color-surface-brand);color:var(--color-brand-on-fill)}.result-label{font-size:var(--typography-label-large-fontSize);font-weight:var(--typography-label-large-fontWeight);line-height:var(--typography-label-large-lineHeight);letter-spacing:var(--typography-label-large-letterSpacing);text-transform:uppercase}.result-value{font-size:var(--typography-heading-h1-fontSize);font-weight:var(--typography-heading-h1-fontWeight);line-height:var(--typography-heading-h1-lineHeight);letter-spacing:var(--typography-heading-h1-letterSpacing);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.result-summary{font-size:var(--typography-body-small-fontSize);font-weight:var(--typography-body-small-fontWeight);line-height:var(--typography-body-small-lineHeight);letter-spacing:var(--typography-body-small-letterSpacing)}.actions{justify-content:flex-end;gap:var(--spacing-16);flex-wrap:wrap;display:flex}`,f=[`competitor-label`,`competitor-summary`,`product-label`,`product-summary`,`savings-label`,`savings-summary`,`actions`],p=[`competitor-total`,`product-total`,`savings`,`period`,`ratio`],m={childList:!0,subtree:!0,characterData:!0,attributes:!0,attributeFilter:[`value`,`selected`]},h=(e,t)=>{let n=Number.parseFloat(String(e));return Number.isFinite(n)&&n>=0?n:t},g=class extends t{constructor(...e){super(...e),this.endpoints=`1000`,this.presets=`100,500,1000,5000,10000`,this.competitorPrice=``,this.price=``,this.currency=`USD`,this._endpoints=0,this._period=``,this._slots=new c(this,{slots:f,text:[`endpoints-label`,`period-label`]}),this._options=new u(this,()=>new MutationObserver(()=>this.requestUpdate()),e=>e.observe(this,m)),this._summaries=new u(this,()=>new MutationObserver(()=>this._fill()),e=>e.observe(this,{childList:!0,subtree:!0}))}static{this.styles=[l,d]}get _presets(){return this.presets.split(`,`).map(e=>h(e.trim(),NaN)).filter(e=>Number.isFinite(e))}get _max(){return Math.max(1,...this._presets)}get options(){return[...this.children].filter(e=>e.localName===`bd-select-option`)}get _periods(){return this.options.map(e=>{let t=s(e);return{value:e.getAttribute(`value`)??t,text:t,selected:e.hasAttribute(`selected`)}})}get _years(){let e=this._periods;return h((e.find(e=>e.value===this._period)??e.find(e=>e.selected)??e[0])?.value,1)}get _locale(){return this.closest(`[lang]`)?.lang||void 0}willUpdate(e){(e.has(`endpoints`)||e.has(`presets`))&&(this._endpoints=Math.min(this._max,Math.round(h(this.endpoints,0))))}updated(){this._fill()}_money(e){try{return new Intl.NumberFormat(this._locale,{style:`currency`,currency:this.currency||`USD`,maximumFractionDigits:0}).format(e)}catch{return new Intl.NumberFormat(this._locale,{maximumFractionDigits:0}).format(e)}}_totals(){let e=h(this.competitorPrice,0),t=h(this.price,0),n=this._years,r=this._endpoints*e*n,i=this._endpoints*t*n;return{competitorTotal:r,productTotal:i,savings:r-i,years:n,ratio:t>0?Math.round(e/t*10)/10:0}}_fill(){let{competitorTotal:e,productTotal:t,savings:n,years:r,ratio:i}=this._totals(),a={"competitor-total":this._money(e),"product-total":this._money(t),savings:this._money(n),period:new Intl.NumberFormat(this._locale).format(r),ratio:new Intl.NumberFormat(this._locale).format(i)};for(let e of this.querySelectorAll(`[data-calc]`)){if(e.closest(`bd-competition-calculator`)!==this)continue;let t=e.dataset.calc;Object.hasOwn(a,t)&&e.textContent!==a[t]&&(e.textContent=a[t])}}_setEndpoints(e){this._endpoints=Math.min(this._max,Math.max(0,Math.round(e)))}_onFieldChange(e){let t=e.target;this._setEndpoints(h(t.value,this._endpoints)),t.value=String(this._endpoints)}_onRangeInput(e){this._setEndpoints(h(e.target.value,this._endpoints))}_onPeriodChange(e){this._period=e.target.value}render(){let t=e=>this._slots.has(e),{competitorTotal:n,productTotal:r,savings:i}=this._totals(),a=String(this._endpoints),o=this._max,s=this._slots.text(`endpoints-label`),c=this._periods,l=String(this._years);return e`
      <div class="bd-ensemble">
        <div class="panel">
          <div class="controls">
            <div class="field endpoints">
              <span class="field-label" aria-hidden="true"><slot name="endpoints-label"></slot></span>
              <bd-input
                class="count"
                type="number"
                inputmode="numeric"
                min="0"
                max=${String(o)}
                aria-label=${s}
                .value=${a}
                @change=${this._onFieldChange}
              ></bd-input>
              <input
                class="range"
                type="range"
                min="0"
                max=${String(o)}
                step="1"
                aria-label=${s}
                .value=${a}
                @input=${this._onRangeInput}
              />
              <div class="presets" role="group" aria-label=${s}>
                ${this._presets.map(t=>e`
                  <button
                    type="button"
                    class="preset"
                    aria-pressed=${t===this._endpoints?`true`:`false`}
                    @click=${()=>this._setEndpoints(t)}
                  >${new Intl.NumberFormat(this._locale,{useGrouping:!1}).format(t)}</button>
                `)}
              </div>
            </div>

            <div class="field period" ?hidden=${c.length===0}>
              <span class="field-label" aria-hidden="true"><slot name="period-label"></slot></span>
              <bd-select
                class="period-select"
                aria-label=${this._slots.text(`period-label`)}
                .value=${l}
                @change=${this._onPeriodChange}
              >
                ${c.map(t=>e`
                  <bd-select-option value=${t.value} ?selected=${t.value===l}>${t.text}</bd-select-option>
                `)}
              </bd-select>
            </div>
          </div>

          <div class="results">
            <div class="result">
              <span class="result-label" ?hidden=${!t(`competitor-label`)}><slot name="competitor-label"></slot></span>
              <span class="result-value">${this._money(n)}</span>
              <span class="result-summary" ?hidden=${!t(`competitor-summary`)}><slot name="competitor-summary"></slot></span>
            </div>
            <div class="result">
              <span class="result-label" ?hidden=${!t(`product-label`)}><slot name="product-label"></slot></span>
              <span class="result-value">${this._money(r)}</span>
              <span class="result-summary" ?hidden=${!t(`product-summary`)}><slot name="product-summary"></slot></span>
            </div>
            <div class="result savings">
              <span class="result-label" ?hidden=${!t(`savings-label`)}><slot name="savings-label"></slot></span>
              <span class="result-value">${this._money(i)}</span>
              <span class="result-summary" ?hidden=${!t(`savings-summary`)}><slot name="savings-summary"></slot></span>
            </div>
          </div>

          <div class="actions" ?hidden=${!t(`actions`)}><slot name="actions"></slot></div>
        </div>
      </div>
    `}};o([r({type:String})],g.prototype,`endpoints`,void 0),o([r({type:String})],g.prototype,`presets`,void 0),o([r({type:String,attribute:`competitor-price`})],g.prototype,`competitorPrice`,void 0),o([r({type:String})],g.prototype,`price`,void 0),o([r({type:String})],g.prototype,`currency`,void 0),o([i()],g.prototype,`_endpoints`,void 0),o([i()],g.prototype,`_period`,void 0),g=o([a(`bd-competition-calculator`)],g);export{g as BdCompetitionCalculator,p as CALC_VALUES};