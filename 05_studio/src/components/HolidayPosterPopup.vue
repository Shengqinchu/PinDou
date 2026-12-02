<script setup lang="ts">
import { onMounted,ref,watch } from 'vue';
import { PhX } from '@phosphor-icons/vue';
import { contentModule } from '../content-store';
import homeDefaults from '../content/pages-Home.json';
import { useStudioModal } from '../modal';
import { isContentPreview } from '../preview-context';
import { readSession,saveSession } from '../reservations';
import { say } from '../state';
import { copy } from '../visit/copy';
// Shown once per browser session until the last day of the campaign, Hamilton time.
const campaign={id:'xmas-2026',until:'2026-12-30'};
const home=contentModule('pages-Home',homeDefaults);
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto'}).format(new Date());
const seenKey='puppy-poster:'+campaign.id;
const active=today<=campaign.until&&!isContentPreview()&&!readSession(seenKey);
const dialog=ref<HTMLDialogElement>(),image=ref<HTMLImageElement>(),open=ref(false);
const modal=useStudioModal(dialog,'photo');
function dismiss(){saveSession(seenKey,true);open.value=false;}
// Wait for the poster so the dialog never opens empty, and never stack over another dialog.
function ready(){if(active&&!open.value&&!document.querySelector('dialog[open]'))open.value=true;}
watch(open,value=>value?modal.open():modal.close());
onMounted(()=>{if(image.value?.complete&&image.value.naturalWidth)ready();});
</script>
<template>
 <Teleport v-if="active" to="body"><dialog ref="dialog" class="modal-shell poster-dialog" :aria-label="say(copy.poster_alt)" @cancel.prevent="dismiss">
  <div class="modal-shade" aria-hidden="true" @click="dismiss"/>
  <section class="modal-panel poster-panel">
   <RouterLink to="/visit" class="poster-link" :aria-label="say(copy.poster_alt)+' · '+say(home.come_create_2eee81)" @click="dismiss"><img ref="image" src="/studio-media/campaign/xmas-2026-poster-1200.webp" srcset="/studio-media/campaign/xmas-2026-poster-640.webp 640w, /studio-media/campaign/xmas-2026-poster-1200.webp 1200w" sizes="(max-width: 600px) calc(100vw - 32px), 540px" width="1200" height="1600" :alt="say(copy.poster_alt)" decoding="async" @load="ready"/></RouterLink>
   <button type="button" class="icon-button poster-close" :aria-label="say(copy.close)" autofocus @click="dismiss"><PhX/></button>
  </section>
 </dialog></Teleport>
</template>
<style>
.modal-shell.poster-dialog{position:fixed;inset:var(--visible-top,0px) 0 auto;width:100%;height:var(--visible-height,100dvh);max-width:none;max-height:none;padding:0;margin:0;border:0;background:transparent;overflow:hidden}
.poster-dialog[open]{display:flex;align-items:center;justify-content:center}
.poster-panel{position:relative;line-height:0}
.poster-link{display:block;border-radius:22px;outline-offset:4px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .3s cubic-bezier(.4,0,.2,1),box-shadow .3s cubic-bezier(.4,0,.2,1);box-shadow:0 26px 80px #101b1259}
.poster-link img{display:block;width:auto;height:auto;max-width:min(540px,calc(100vw - 32px));max-height:calc(var(--visible-height,100dvh) - 48px);border-radius:22px}
.poster-link:active{transform:scale(.985)}
@media(hover:hover) and (pointer:fine){.poster-link:hover{transform:translateY(-3px);box-shadow:0 32px 90px #101b1266}}
.poster-close{position:absolute;top:10px;right:10px;min-width:44px;min-height:44px;border-radius:50%;background:#fffffff0;box-shadow:0 4px 14px #101b1226}
@media(max-width:480px){.poster-link,.poster-link img{border-radius:18px}.poster-close{top:6px;right:6px}}
</style>
