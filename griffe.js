// Every sound of a reload: [share of the reload, sound, loudness, speed]. A sprite in snd/lade.mp3 starts with its contact, so the share is the moment of the touch in rifle.js (K.kl, K.kr) or gurt.js (PG).
import{PG as p}from'./gurt.js';
export const GRIFF=[
 // rifle: glove on the magazine, out, pouch, edge finds the well, seated, back on the fore-end
 [[.160,'gw_griff',.42],[.195,'gw_raus',.62],[.455,'gw_tasche',.26],[.665,'gw_an',.36],[.700,'gw_ein',.72],[.790,'gw_griff',.60,.8],[.965,'w_fass',.26]],
 // minigun: catch and hinge of the cover, handle, box off, new one, hook, catch, belt taken, laid in, cover shut, barrels take the first round
 [[p.lat,'mg_riegel',.40],[p.opn-.0628,'mg_auf',.46],[p.grb,'mg_griff',.40],[p.unh+.010,'mg_los',.64],[p.neu,'mg_neu',.30],[p.hk,'mg_haken',.44],[p.clk,'mg_ein',.86],[p.pin,'mg_gurt',.32],[p.lay-.036,'mg_legen',.40],[p.sht,'mg_zu',.84],[p.tr0,'mg_dreh',.50],[.985,"w_fass",.28]],
 // revolver: latch, cylinder at its stop, rod, belt, rounds in, knob, cylinder shut
 [[.120,'rv_auf',.40],[.182,'rv_stop',.36],[.284,'rv_stange',.50],[.430,'rv_griff',.26],[.655,'rv_lade',.50],[.700,'rv_knopf',.36],[.866,'rv_zu',.66],[.970,'w_fass',.20]]];
// plays what lies between two moments
export const griff=(snd,w,r0,r)=>{for(const g of GRIFF[w])if(r0<g[0]&&r>=g[0])snd.play(g[1],g[2]*(.92+.16*Math.random()),{rate:(g[3]||1)*(.97+.06*Math.random()),wet:.35})};
