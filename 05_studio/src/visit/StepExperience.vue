<script setup lang="ts">
import LiftTitle from '../components/LiftTitle.vue';
import { PhCaretRight,PhClock,PhSun,PhFlower } from '@phosphor-icons/vue';
import { patchCopy } from '../patch-reservations';
import { computed,ref,onMounted,onBeforeUnmount } from 'vue';
import { installMotif } from '../motif';
import { say,formatCopy } from '../state';
import { usePatchPromotion,promotionCopy } from '../patch-promotion';
import { copy,words,prices } from './copy';
import MoneyText from '../components/MoneyText.vue';
import InfoTip from '../components/InfoTip.vue';
import OfferDetailsDialog from './OfferDetailsDialog.vue';
import type { VisitFlow } from './useVisitFlow';
defineProps<{flow:VisitFlow}>();
const {promotion}=usePatchPromotion();
// Presentation only: the owner's copy stays whole for the mini program, which
// shows the same keys as plain lines.
function splitOffer(text:string){
 const at=text.includes(' · ')?text.indexOf(' · '):text.lastIndexOf(' ');
 return at>0?{name:text.slice(0,at),until:text.slice(at).replace(/^\s*·?\s*/,'')}:{name:text,until:''};
}
function splitPrices(text:string){
 const at=text.search(/(?:CAD|CNY)\s*\d|\d[\d.,]*\s*(?:CAD|CNY)/);
 if(at<0)return {label:text,prices:[] as {money:string;unit:string}[]};
 return {label:text.slice(0,at).replace(/[\s·:：]+$/,''),prices:text.slice(at).split(/\s+·\s+/).map(item=>{
  const match=item.match(/^((?:CAD|CNY)\s*\d[\d.,]*|\d[\d.,]*\s*(?:CAD|CNY))\s*(.*)$/);
  return match?{money:match[1],unit:match[2]}:{money:'',unit:item};
 })};
}
// Both offer names reuse the home puppy's motif: slow drift, hover tilt, tap squash.
const offerMotif=ref<HTMLElement>(),prepaidMotif=ref<HTMLElement>();let stopMotifs:(()=>void)[]=[];
onMounted(()=>{stopMotifs=[offerMotif.value,prepaidMotif.value].filter((el):el is HTMLElement=>!!el).map(installMotif);});
onBeforeUnmount(()=>stopMotifs.forEach(stop=>stop()));
const offer=computed(()=>({...splitOffer(say(copy.holiday_offer_title)),board:splitPrices(say(copy.holiday_new_guests)),more:say(copy.holiday_bring_friends).split(/\s+·\s+/).filter(Boolean),details:!!say(copy.holiday_details).trim()}));
// The price line is the first activity; each linked line after it opens its own section.
const detailsSection=ref<number|null>(null);
</script>
<template>
 <div class="visit-stage-title"><LiftTitle as="h2" :text="say(copy.experience)"/></div>
 <fieldset class="visit-plans"><legend class="sr-only">{{say(copy.experience)}}</legend>
  <label :class="{selected:flow.draft.booking.plan==='hourly'}"><input type="radio" name="visit-plan" value="hourly" :checked="flow.draft.booking.plan==='hourly'" @change="flow.choosePlan('hourly')"/><i class="visit-plan-dot" aria-hidden="true"/><PhClock/><strong>{{say(words.by_the_hour_5300b2)}}</strong><span>{{say(words.at_least_two_hours_9f144b)}}</span><div><MoneyText :text="'CAD '+prices.hourly"/><small>{{say(words.hour_person_7ea78f)}}</small></div></label>
  <label :class="{selected:flow.draft.booking.plan==='day'}"><input type="radio" name="visit-plan" value="day" :checked="flow.draft.booking.plan==='day'" @change="flow.choosePlan('day')"/><i class="visit-plan-dot" aria-hidden="true"/><PhSun/><strong>{{say(words.a_day_of_making_01d6e2)}}</strong><span>{{say(copy.day_until_close)}}</span><div><MoneyText :text="'CAD '+prices.day_one"/><small>{{say(words.one_guest_684bef)}}</small></div><dl class="visit-day-prices"><div><dt>{{say(copy.two)}}</dt><dd><MoneyText :text="'CAD '+prices.day_two"/></dd></div><div><dt>{{say(copy.three)}}</dt><dd><MoneyText :text="'CAD '+prices.day_three"/></dd></div></dl></label>
  <label :class="{selected:flow.draft.booking.plan==='patch'}"><input type="radio" name="visit-plan" value="patch" :checked="flow.draft.booking.plan==='patch'" @change="flow.choosePlan('patch')"/><i class="visit-plan-dot" aria-hidden="true"/><PhFlower/><strong>{{say(patchCopy.patch)}}</strong><span>{{say(patchCopy.description)}}</span><span v-if="promotion?.enabled" class="visit-patch-promotion"><b>{{say(promotionCopy.launch)}}</b><span>{{say(promotion.remaining>0?promotionCopy.card:promotionCopy.exhausted)}} <small>{{formatCopy(promotionCopy.remaining,{v0:promotion.remaining,v1:promotion.quota})}}</small></span><span>{{say(promotionCopy.bonus)}}</span></span></label>
 <div class="visit-promotions visit-combined-offers">
  <article class="visit-limited-offer">
   <div class="visit-offer-heading"><h3><button ref="offerMotif" type="button" class="visit-offer-motif motif-interactive"><span class="motif-float"><span class="motif-touch">{{offer.name}}</span></span></button></h3><InfoTip :label="say(copy.offer_details)"><p>{{say(copy.offer_note)}}</p></InfoTip><span v-if="offer.until" class="visit-limited-until">{{offer.until}}</span></div>
   <p class="visit-limited-row visit-limited-board"><span>{{offer.board.label}}</span><span v-if="offer.board.prices.length" class="visit-limited-prices"><span v-for="(price,i) in offer.board.prices" :key="i"><strong v-if="price.money"><MoneyText :text="price.money"/></strong><small>{{price.unit}}</small></span></span></p>
   <p v-for="(item,i) in offer.more" :key="i" class="visit-limited-row visit-limited-more"><span>{{item}}</span><button v-if="offer.details" type="button" class="text-link visit-offer-more" :aria-label="item+' · '+say(copy.offer_more)" @click="detailsSection=i+1">{{say(copy.offer_more)}}<PhCaretRight aria-hidden="true"/></button></p>
  </article>
  <article class="visit-prepaid"><div class="visit-offer-heading"><h3><button ref="prepaidMotif" type="button" class="visit-offer-motif motif-interactive"><span class="motif-float"><span class="motif-touch">{{say(copy.prepaid_title)}}</span></span></button></h3><InfoTip :label="say(copy.prepaid_details)"><p>{{say(words.prepay_at_least_10_hours_and_at_8815bf)}}</p></InfoTip><strong><MoneyText :text="say(words.ca7_hour_c87a20)"/></strong></div></article>
 </div>
 </fieldset>
 <OfferDetailsDialog :section="detailsSection" @close="detailsSection=null"/>
</template>
<style>
/* One informational offer card shares the same grid as the three choices. */
.visit-plans>.visit-combined-offers{display:flex;flex-direction:column;gap:0;margin:0;background:#f5f7f5;border:1px solid #e0e6e2;border-radius:14px;min-width:0;padding:14px 18px}
.visit-plans .visit-combined-offers>article{border:0;border-radius:0;padding:0;background:transparent}
.visit-plans .visit-combined-offers>article+article{border-top:1px solid #dfe5e1;margin-top:auto;padding-top:10px}
.visit-combined-offers h3{margin-bottom:6px}
.visit-combined-offers strong{font-size:22px}
.visit-offer-heading{display:flex;align-items:center;gap:3px;min-width:0}
.visit-offer-heading{flex-wrap:wrap}.visit-offer-heading h3{margin:0}.visit-offer-heading>strong{margin-left:auto;white-space:nowrap}
.visit-limited-offer{padding-bottom:10px!important}
.visit-limited-offer .visit-offer-heading{flex-wrap:nowrap}
/* Both offer names share one heading style. */
.visit-combined-offers .visit-offer-heading h3{margin:0;font-family:var(--chinese-display);font-size:22px;font-weight:400;line-height:1.35;color:var(--ink)}
.visit-offer-motif{position:relative;display:inline-block;padding:0;border:0;background:none;font:inherit;color:inherit;line-height:inherit;cursor:pointer;touch-action:manipulation}
.visit-offer-motif .motif-float,.visit-offer-motif .motif-touch{display:inline-block;transform-origin:50% 60%}
.visit-offer-motif:focus-visible{outline:2px solid #66849a;outline-offset:3px;border-radius:6px}
.visit-limited-until{margin-left:auto;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
/* Offer lines use the plan cards' description style (label>span). */
.visit-combined-offers .visit-limited-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0;padding:7px 0;font-size:13px;line-height:1.65;color:var(--muted);overflow-wrap:break-word}
.visit-combined-offers .visit-limited-row+.visit-limited-row{border-top:1px solid #dfe5e1}
.visit-limited-board{flex-wrap:wrap;row-gap:2px}
.visit-limited-prices{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:2px 14px;margin-left:auto}
.visit-limited-prices>span{display:inline-flex;align-items:baseline;gap:3px;white-space:nowrap}
.visit-combined-offers .visit-limited-prices strong{font-size:21px;font-weight:400;line-height:1.2;color:var(--ink)}
.visit-limited-prices small{font-size:12px;color:var(--muted)}
.visit-combined-offers .visit-limited-more{align-items:center;padding-block:1px}
.visit-limited-more>span{color:var(--ink)}
.visit-combined-offers .visit-offer-more{display:inline-flex;align-items:center;gap:2px;min-height:40px;padding-block:8px;font-size:13px;color:#4f6b7a;white-space:nowrap}
.visit-combined-offers .visit-prepaid .visit-offer-heading{align-items:center}
.visit-combined-offers .visit-prepaid strong{font-size:18px}
.visit-combined-offers .info-tip-trigger{min-width:36px;min-height:36px}
.visit-plans label>.visit-patch-promotion{display:flex;flex-direction:column;gap:2px;min-height:0;margin-top:7px;padding-top:9px;border-top:1px solid #dfe8ed;font-size:12px;line-height:1.5;color:#536b78}
.visit-patch-promotion b{font-weight:600}.visit-patch-promotion small{font-size:inherit;white-space:nowrap;font-variant-numeric:tabular-nums}
.visit-flow-page[data-step="1"]{height:auto;min-height:min(1100px,calc(var(--visible-height) - var(--visit-header-height,80px)))}
.visit-flow-page[data-step="1"] .visit-scroll{overflow:visible;overscroll-behavior:auto}
@media(min-width:701px){
 .visit-flow-page[data-step="1"]{gap:10px;padding-top:18px}
 .visit-flow-page[data-step="1"] .visit-stage-title{margin-bottom:10px}
 .visit-flow-page[data-step="1"] .visit-plans{gap:12px}
 .visit-flow-page[data-step="1"] .visit-plans>label{padding:14px 18px;gap:5px}
 .visit-flow-page[data-step="1"] .visit-plans label>div{font-size:28px}
 .visit-flow-page[data-step="1"] .visit-plans label>span{font-size:13px}
 .visit-flow-page[data-step="1"] .visit-plans strong{font-size:17px}
 .visit-flow-page[data-step="1"] .visit-combined-offers .visit-limited-prices strong{font-size:22px}
 .visit-flow-page[data-step="1"] .visit-combined-offers .visit-prepaid strong{font-size:19px}
 .visit-flow-page[data-step="1"] .visit-combined-offers p{font-size:13px}
}
@media(min-width:1400px) and (min-height:850px){.visit-plans>.visit-combined-offers{border-radius:18px}}
@media(min-width:701px) and (max-height:730px){.visit-flow-page[data-step="1"]{padding-top:10px;gap:6px}.visit-flow-page[data-step="1"] .visit-plans>label{padding-block:11px}}
@media(max-width:700px){.visit-flow-page .visit-plans{grid-template-columns:1fr}.visit-flow-page .visit-plans>label{padding:16px}.visit-flow-page .visit-plans label>span{min-height:0;font-size:13px}.visit-plans>.visit-combined-offers{padding:16px}.visit-combined-offers p{font-size:12px}}
</style>
