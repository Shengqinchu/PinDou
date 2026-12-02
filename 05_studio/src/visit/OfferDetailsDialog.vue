<script setup lang="ts">
import { computed,ref,useId,watch } from 'vue';
import { PhSnowflake,PhX } from '@phosphor-icons/vue';
import LiftTitle from '../components/LiftTitle.vue';
import { useStudioModal } from '../modal';
import { reducedMotion } from '../ui';
import { say } from '../state';
import { copy } from './copy';
import { parseOfferDetails } from './offer-details';
const props=defineProps<{section:number|null}>();
const emit=defineEmits<{close:[]}>();
const dialog=ref<HTMLDialogElement>(),body=ref<HTMLElement>(),heading=useId(),modal=useStudioModal(dialog,'photo');
const details=computed(()=>parseOfferDetails(say(copy.holiday_details)));
// Like the card's offer name, the title breaks at its " · " instead of inside a word.
const titleLines=computed(()=>details.value.title.split(/\s+·\s+/));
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
     <h3 v-if="part.heading">{{part.heading}}</h3>
     <div v-for="(group,j) in part.blocks" :key="j" class="offer-details-group">
      <template v-for="(block,k) in group" :key="k">
       <ul v-if="block.kind==='list'"><li v-for="(item,m) in block.items" :key="m">{{item}}</li></ul>
       <p v-else :class="'offer-details-'+block.kind">{{block.text}}</p>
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
.offer-details-group+.offer-details-group{margin-top:14px}
.offer-details-lead{font-size:15px;font-weight:500;line-height:1.7;color:var(--ink)}
.offer-details-text{font-size:14px;line-height:1.75;color:#465259}
.offer-details-note{padding-left:1.7em;font-size:13px;line-height:1.7;color:var(--muted)}
.offer-details-group ul{margin:4px 0 0;padding:0;list-style:none}
.offer-details-group li{position:relative;padding-left:16px;font-size:14px;line-height:1.75;color:#3f4a51;overflow-wrap:anywhere}
.offer-details-group li::before{content:"";position:absolute;left:3px;top:.68em;width:6px;height:6px;border-radius:50%;background:var(--xmas-red)}
.offer-details-group li:nth-child(even)::before{background:var(--xmas-green)}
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
}
@media(max-height:520px){.offer-details-header{padding:28px 50px 10px}.offer-details-header h2{font-size:20px;line-height:1.4}.offer-details-close{top:12px}}
</style>
