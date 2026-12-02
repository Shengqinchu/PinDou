<script setup lang="ts">
import { computed,h,ref,useId,watch,type FunctionalComponent } from 'vue';
import { PhSnowflake,PhX } from '@phosphor-icons/vue';
import LiftTitle from '../components/LiftTitle.vue';
import { useStudioModal } from '../modal';
import { reducedMotion } from '../ui';
import { say } from '../state';
import { copy } from './copy';
import { parseOfferDetails,type Segment } from './offer-details';
const props=defineProps<{section:number|null}>();
const emit=defineEmits<{close:[]}>();
const dialog=ref<HTMLDialogElement>(),body=ref<HTMLElement>(),heading=useId(),modal=useStudioModal(dialog,'photo');
const details=computed(()=>parseOfferDetails(say(copy.holiday_details)));
// Like the card's offer name, the title breaks at its " · " instead of inside a word.
const titleLines=computed(()=>details.value.title.split(/\s+·\s+/));
const Price:FunctionalComponent<{parts:Segment[]}>=props=>props.parts.map(part=>typeof part==='string'?part
 :part.original?h('span',{class:'offer-price-original'},[part.prefix,h('s',[part.amount,part.currency?' '+part.currency:'',part.suffix])])
 :h('span',{class:'offer-price'},[h('b',part.amount),part.currency?h('small',part.currency):null,part.suffix?h('span',{class:'offer-price-unit'},part.suffix):null]));
const flakes=Array.from({length:12},(_,i)=>({left:`${(i*37+9)%100}%`,size:`${3+i%3}px`,animationDuration:`${7+(i*3)%5}s`,animationDelay:`${-((i*1.9)%9).toFixed(1)}s`}));
const end=ref(false);
function measure(){const el=body.value;end.value=!el||el.scrollTop+el.clientHeight>=el.scrollHeight-6;}
watch(()=>props.section,async section=>{
 if(section===null){modal.close();return;}
 await modal.open();
 const el=body.value;if(!el)return;
 el.scrollTop=0;measure();
 const target=el.querySelector<HTMLElement>(`[data-section="${section}"]`);
 if(!target)return;
 // Open at the top, then glide down to the linked activity so the text above stays discoverable.
 setTimeout(()=>{if(props.section===section)body.value?.scrollTo({top:Math.max(0,target.offsetTop-6),behavior:reducedMotion()?'auto':'smooth'});},reducedMotion()?0:220);
});
</script>
<template>
 <Teleport to="body"><dialog ref="dialog" class="modal-shell offer-details-dialog" :aria-labelledby="heading" @cancel.prevent="emit('close')">
  <div class="modal-shade" aria-hidden="true" @click="emit('close')"/>
  <section class="modal-panel offer-details-panel" :class="{'offer-details-end':end}">
   <header class="offer-details-header">
    <span class="offer-details-snow" aria-hidden="true"><i v-for="(flake,i) in flakes" :key="i" :style="{left:flake.left,width:flake.size,height:flake.size,animationDuration:flake.animationDuration,animationDelay:flake.animationDelay}"/></span>
    <span class="offer-details-lights" aria-hidden="true"><i v-for="n in 17" :key="n"/></span>
    <LiftTitle :id="heading" as="h2" :text="titleLines"/>
    <button type="button" class="icon-button offer-details-close" :aria-label="say(copy.close)" autofocus @click="emit('close')"><PhX/></button>
   </header>
   <div ref="body" class="offer-details-body" tabindex="0" role="region" :aria-labelledby="heading" @scroll.passive="measure">
    <section v-for="(part,i) in details.parts" :key="i" :class="['offer-details-part','offer-details-'+part.kind]" :data-section="part.kind==='section'?part.section:undefined">
     <span v-if="part.kind==='section'" class="offer-details-divider" aria-hidden="true"><PhSnowflake :size="15"/></span>
     <h3 v-if="part.heading"><span class="offer-details-label">{{part.heading[0]}}</span><span class="offer-details-name">{{part.heading[1]}}</span></h3>
     <div v-for="(group,j) in part.groups" :key="j" :class="['offer-details-group',{'offer-details-featured':group.featured}]">
      <template v-if="group.featured">
       <span class="offer-details-badge">{{say(copy.offer_recommended)}}</span>
       <p class="offer-details-featured-title"><Price :parts="group.featured.title"/></p>
       <p v-if="group.featured.deal.length" class="offer-details-deal"><Price :parts="group.featured.deal"/></p>
      </template>
      <template v-for="(block,k) in group.blocks" :key="k">
       <ul v-if="block.kind==='list'"><li v-for="(item,m) in block.items" :key="m"><Price :parts="item"/></li></ul>
       <ul v-else-if="block.kind==='tiles'" class="offer-details-tiles"><li v-for="(tile,m) in block.items" :key="m"><span class="offer-details-tile-price"><Price :parts="[tile.price]"/></span><span class="offer-details-tile-caption"><Price :parts="tile.caption"/></span></li></ul>
       <dl v-else-if="block.kind==='rows'" class="offer-details-rows"><div v-for="(row,m) in block.items" :key="m"><dt>{{row.label}}</dt><dd v-for="(cell,n) in row.cells" :key="n"><Price :parts="cell"/></dd></div></dl>
       <p v-else :class="'offer-details-'+block.kind"><Price :parts="block.segments"/></p>
      </template>
     </div>
    </section>
   </div>
  </section>
 </dialog></Teleport>
</template>
<style>
.modal-shell.offer-details-dialog{position:fixed;inset:var(--visible-top,0px) 0 auto;width:100%;height:var(--visible-height,100dvh);max-width:none;max-height:none;padding:20px 0;margin:0;border:0;background:transparent;overflow:hidden}
.offer-details-dialog[open]{display:flex;align-items:center;justify-content:center}
.offer-details-panel{--xmas-red:#b5483c;--xmas-green:#3d6f54;--xmas-gold:#d2a246;--xmas-paper:#fffdfa;position:relative;display:flex;flex-direction:column;width:min(520px,calc(100vw - 32px));max-height:calc(var(--visible-height,100dvh) - 40px);border:1px solid #ebe3d8;border-radius:24px;background:var(--xmas-paper);box-shadow:0 20px 70px #3449571c;overflow:hidden}
.offer-details-panel::after{content:"";position:absolute;inset:auto 0 0;height:46px;background:linear-gradient(#fffdfa00,var(--xmas-paper) 80%);pointer-events:none;transition:opacity .3s cubic-bezier(.4,0,.2,1)}
.offer-details-panel.offer-details-end::after{opacity:0}
.offer-details-header{position:relative;flex-shrink:0;padding:36px 54px 16px;text-align:center;background:linear-gradient(#f2f7fa,var(--xmas-paper));border-bottom:1px dashed #e7ddd1;overflow:hidden}
.offer-details-header h2{position:relative;margin:0;font-size:clamp(21px,4.6vw,26px);line-height:1.5;color:var(--ink)}
.offer-details-close{position:absolute;right:8px;top:18px;z-index:2;min-width:44px;min-height:44px}
/* A string of lights along the top edge; bulbs alternate red, gold and green. */
.offer-details-lights{position:absolute;inset:0 0 auto;height:24px;display:flex;justify-content:space-between;padding:0 12px;pointer-events:none}
.offer-details-lights::before{content:"";position:absolute;inset:7px 0 auto;height:1px;background:#cbd0c9}
.offer-details-lights i{position:relative;top:9px;width:7px;height:10px;border-radius:50% 50% 50% 50%/42% 42% 58% 58%;background:var(--xmas-red);box-shadow:0 0 7px #b5483c59;animation:offer-twinkle 2.8s ease-in-out infinite}
.offer-details-lights i::before{content:"";position:absolute;left:1.5px;top:-2.5px;width:4px;height:3px;border-radius:1px;background:#8f978f}
.offer-details-lights i:nth-child(even){top:12px}
.offer-details-lights i:nth-child(3n+2){background:var(--xmas-gold);box-shadow:0 0 7px #d2a24666;animation-delay:-.9s}
.offer-details-lights i:nth-child(3n){background:var(--xmas-green);box-shadow:0 0 7px #3d6f5459;animation-delay:-1.8s}
@keyframes offer-twinkle{0%,100%{opacity:1}50%{opacity:.5}}
.offer-details-snow{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.offer-details-snow i{position:absolute;top:-8px;border-radius:50%;background:#c9dce8;opacity:0;animation:offer-snow 8s linear infinite}
@keyframes offer-snow{0%{transform:translate3d(0,0,0);opacity:0}15%{opacity:.9}80%{opacity:.75}100%{transform:translate3d(16px,140px,0);opacity:0}}
.offer-details-body{position:relative;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px 28px 40px;outline:none}
.offer-details-body:focus-visible{box-shadow:inset 0 0 0 2px #66849a}
.offer-details-body p{margin:0;overflow-wrap:anywhere}
.offer-details-intro{padding:12px 16px;border-radius:14px;background:#f6f0e8}
.offer-details-intro .offer-details-lead{font-size:14px;line-height:1.75}
.offer-details-part.offer-details-section{position:relative;margin-top:26px;padding-top:22px;border-top:1px dashed #e4d9cc}
.offer-details-divider{position:absolute;top:-10px;left:50%;display:grid;place-items:center;width:30px;height:20px;transform:translateX(-50%);background:var(--xmas-paper);color:var(--xmas-green)}
.offer-details-section:nth-child(even) .offer-details-divider{color:var(--xmas-red)}
.offer-details-section h3{margin:0 0 6px;font-family:var(--chinese-display);font-size:21px;font-weight:400;line-height:1.45;color:var(--ink)}
.offer-details-label{white-space:nowrap}.offer-details-name{display:inline-block}
.offer-details-body p,.offer-details-group li{text-wrap:pretty}
.offer-details-group+.offer-details-group{margin-top:14px}
.offer-details-lead{font-size:15px;font-weight:500;line-height:1.7;color:var(--ink)}
.offer-details-text{font-size:14px;line-height:1.75;color:#465259}
.offer-details-note{padding-left:1.7em;font-size:13px;line-height:1.7;color:var(--muted)}
.offer-details-group ul{margin:4px 0 0;padding:0;list-style:none}
.offer-details-group li{position:relative;padding-left:16px;font-size:14px;line-height:1.75;color:#3f4a51;overflow-wrap:anywhere}
.offer-details-group li::before{content:"";position:absolute;left:3px;top:.68em;width:6px;height:6px;border-radius:50%;background:var(--xmas-red)}
.offer-details-group li:nth-child(even)::before{background:var(--xmas-green)}
/* Every price stands out; tiles, rows and the featured deal give them room. */
.offer-price b{font-size:1.2em;font-weight:600;color:var(--xmas-red);font-variant-numeric:tabular-nums}
.offer-price small{margin-left:.15em;font-size:.62em;font-weight:500;color:var(--xmas-red)}
.offer-price-original s{color:var(--muted);text-decoration-thickness:1px}
.offer-details-group .offer-details-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(30%,132px),1fr));gap:10px;margin:12px 0 2px}
.offer-details-tiles li{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:14px 8px 12px;border:1px solid #f0d6cf;border-radius:16px;background:linear-gradient(#fff,#fff7f4);box-shadow:0 8px 20px #b5483c14;text-align:center}
.offer-details-group .offer-details-tiles li::before{content:none}
.offer-details-tile-price{line-height:1.1}
.offer-details-tile-price b{font-size:clamp(26px,6.4vw,32px);font-weight:600}
.offer-details-tile-price .offer-price-unit{font-size:13px;color:var(--muted)}
.offer-details-tile-caption{font-size:13px;line-height:1.5;color:#56636a}
.offer-details-rows{margin:8px 0 2px;border:1px solid #f0d6cf;border-radius:16px;background:#fff;box-shadow:0 8px 20px #b5483c12;overflow:hidden}
.offer-details-rows>div{display:grid;grid-template-columns:minmax(4.2em,auto) 1fr 1fr;align-items:baseline;gap:6px 12px;padding:12px 16px}
.offer-details-rows>div+div{border-top:1px dashed #efd9d3}
.offer-details-rows dt{font-size:14px;font-weight:500;color:var(--ink);white-space:nowrap}
.offer-details-rows dd{margin:0;font-size:13px;line-height:1.35;color:var(--muted);text-align:right}
.offer-details-rows dd b{font-size:26px}
.offer-details-rows .offer-price-unit{color:var(--muted)}
.offer-details-group.offer-details-featured{position:relative;margin-top:24px;padding:20px 18px 16px;border:1.5px solid #e6a99e;border-radius:18px;background:radial-gradient(circle at 100% 0,#fde8e1,transparent 58%),linear-gradient(160deg,#fff6f2,#fffdfa 70%);box-shadow:0 12px 30px #b5483c24}
.offer-details-badge{position:absolute;top:-12px;left:16px;padding:3px 12px;border-radius:999px;background:var(--xmas-red);color:#fff;font-size:12px;font-weight:600;letter-spacing:.12em;box-shadow:0 4px 12px #b5483c40;animation:offer-badge 2.6s ease-in-out infinite}
@keyframes offer-badge{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.offer-details-featured-title{font-size:17px;font-weight:600;line-height:1.6;color:var(--ink)}
.offer-details-deal{margin:2px 0 6px!important;font-size:17px;line-height:1.3;color:var(--ink)}
.offer-details-deal b{font-size:46px;line-height:1}
.offer-details-deal small{font-size:.5em}
.offer-details-featured .offer-details-text{color:#4b3a36}
.offer-details-closing{margin-top:28px;padding-top:22px;border-top:1px dashed #e4d9cc;text-align:center}
.offer-details-closing .offer-details-lead{font-family:var(--chinese-display);font-size:18px;font-weight:400}
.offer-details-closing .offer-details-note{padding-left:0;margin-top:4px}
@media(max-width:480px){
 .offer-details-panel{width:calc(100vw - 24px);border-radius:20px}
 .offer-details-header{padding:34px 48px 14px}
 .offer-details-close{right:4px;top:16px}
 .offer-details-body{padding:14px 18px 36px}
 .offer-details-intro{padding:11px 13px}
 .offer-details-section h3{font-size:19px}
 .offer-details-group .offer-details-tiles{gap:7px}
 .offer-details-tiles li{padding:12px 4px 10px;border-radius:14px}
 .offer-details-rows>div{padding:11px 12px;gap:4px 8px}
 .offer-details-rows dd b{font-size:22px}
 .offer-details-deal b{font-size:40px}
}
@media(max-height:520px){.offer-details-header{padding:28px 50px 10px}.offer-details-header h2{font-size:20px;line-height:1.4}.offer-details-close{top:12px}}
</style>
