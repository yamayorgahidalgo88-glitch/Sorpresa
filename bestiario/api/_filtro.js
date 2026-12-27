// GREVOS · filtro de palabras para nombres, clanes y chat. En el chat la palabra sale con ***; en un nombre no se deja.
// Es una red gruesa: lo que se escape se denuncia desde el juego (ver _normas.js). Para añadir una palabra basta con ponerla en su lista, sin tildes.
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '€': 'e', '!': 'i', '|': 'i' };
const plano = t => String(t || '').normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff]/g, '').toLowerCase();
const letras = t => plano(t).replace(/[013457@$€!|]/g, c => LEET[c]).replace(/(.)\1+/g, '$1');   // «Putaaa» y «puta» son lo mismo
// palabra entera (con plural)
const PAL = `puta puto putita putito putilla puton putada hijoputa hijaputa hijodeputa hdp hp ptm ptmr joputa jodeputa gilipollas gilipolla gilipoyas subnormal retrasado retrasada mongolo mongola mongolico cabron cabrona cabronazo zorra furcia guarra ramera
 maricon maricona marica mariquita bollera tortillera travelo sudaca negrata moromierda panchito gitanaco machupichu polla poya pollon verga coño cono chocho picha follar follada follo follame foyar chupamela chupapollas comepollas mamada mamon mamona mamahuevo mamaguevo
 pajero pajillero paja pajote correrse corrida semen porno porn xxx nudes tetas tetona culo culazo ojete pezon vagina pene cagar mierda mierdas imbecil idiota estupido estupida tarado tarada anormal pendejo pendeja culero culera chingar chingada chingatumadre pinche boludo pelotudo pelotuda concha conchatumadre conchadetumadre malparido malparida gonorrea hijueputa carajo
 suicidate matate violar violador violacion pedofilo pederasta pedofilia nazi hitler heilhitler etarra terrorista cocaina heroina porro marihuana
 fuck fucker fucking fuk fck motherfucker shit bitch asshole bastard cunt dick dickhead cock pussy slut whore nigger nigga nigro faggot fag retard retarded tranny kys rape rapist pedo pedophile cum blowjob boobs penis sex sexy sexo hentai onlyfans`.split(/\s+/);
// trozos que no tienen otra lectura: valen dentro de cualquier palabra («xXputaXx»)
const TROZO = `hijodeput hijoput joderput gilipol subnorm maricon follar chupapol comepol mamahuev hitler pedofil pederast violador suicidat conchatumadr conchadetumadr hijueput malparid motherfuck fuck niger niga fagot whore blowjob hentai pornhub onlyfans porno`.split(/\s+/);
const SANAS = new Set(['nigeria', 'nigeriano', 'nigeriana']);
const MALAS = new Set(PAL.flatMap(p => { const b = letras(p); return [b, b + 's', b + 'es']; })); for (const x of ['cono', 'conos', 'polas', 'pecho', 'pola', 'poya', 'concha', 'conchas', 'pinche', 'pinches', 'paja', 'pajas', 'corida', 'coridas', 'mariquita', 'mariquitas', 'hp', 'pene s']) MALAS.delete(x);   // también son palabras normales (cono, polla de la gallina, ayudante de cocina, insecto, vida del personaje…)
const mala = w => { const l = letras(w); if (!l || SANAS.has(l)) return false; return MALAS.has(l) || MALAS.has(letras(String(w).replace(/\d/g, ''))) || /(^|la|el|de|x|_|\d)put[oa]/.test(l) || TROZO.some(t => l.includes(letras(t))) || /^coño+s?$/i.test(String(w).normalize('NFC')) || /^pol{2,}(a|as)$/.test(plano(w)); };
const TROCEA = /[\p{L}\p{N}\p{M}@$€!|]+/gu;
const ENLACE = /(https?:|www\.|discord|t\.me|wa\.me|bit\.ly|telegram|whats?app|\b[\w-]{2,}\s?\.\s?(com|net|org|es|gg|io|me|xyz|ru|tv|link|app|dev)\b)/i, CORREO = /[\w.+-]+\s?@\s?[\w-]+\s?\.\s?[a-z]{2,}/i, TELEFONO = /(?:\+|\b[6-9])(?:[\s.-]?\d){8,}/;
module.exports = {
  mala,
  // nombres de jugador y de clan: también separando letras («p u t a», «p_u_t_a»)
  nombreMalo(n) { const w = String(n || '').match(TROCEA) || []; return w.some(mala) || w.length > 2 && w.every(x => [...x].length === 1) && mala(w.join('')) || w.length === 2 && mala(w.join('')) || ENLACE.test(n); },
  privado: t => ENLACE.test(t) || CORREO.test(t) || TELEFONO.test(t),   // enlaces, correos y teléfonos: no se mandan al chat
  tapa(t) {
    t = String(t).replace(TROCEA, w => mala(w) ? '***' : w);
    return t.replace(/(?<![\p{L}\p{N}])(?:[\p{L}@$013457][\s._*-]+){2,}[\p{L}@$013457](?![\p{L}\p{N}])/gu, g => mala(g.replace(/[\s._*-]+/g, '')) ? '***' : g);
  },
};
