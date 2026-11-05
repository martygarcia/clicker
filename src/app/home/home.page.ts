import { Component,OnInit,signal,inject,ChangeDetectorRef } from '@angular/core';
import { ModalController ,
  IonHeader, IonGrid,IonRow,IonCol,
  IonToolbar, IonTitle, IonContent,
  ToastController ,IonButton,IonIcon, IonProgressBar } from '@ionic/angular';
import { ShopComponent } from './shop/shop.component'
import { InventarioComponent } from './inventario/inventario.component'
import { CombatirComponent } from './combatir/combatir.component'
import { PokedexComponent } from './pokedex/pokedex.component'
import { FACTOR_REPETIDA, bonusDe, cantidadMedalla, multiplicadorBolas, multiplicadorMedallas, multiplicadorTotal } from './medallas'
import { MostrarGeo } from './formato'
import { addIcons } from 'ionicons';
import { cart, paw, cube, trophy, book } from 'ionicons/icons'
import pokedex from '../../assets/data/pokedex.json'
import catalogo from '../../assets/data/items.json'
import entrenadores from '../../assets/data/entrenadores.json'

// URL de prueba: cuando tengas las imágenes locales, cámbiala por
// `assets/img/pokemon/${id}.png`
const SPRITE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';

// Una foto del fondo decorativo de home. La posición y el tamaño se
// sortean UNA sola vez en ngOnInit: si se sortearan en la plantilla,
// cambiarían con cada revisión de Angular y todo parpadearía.
type BolaFondo = {
  id: number;
  name: string;
  rareza: string;
  img: string;
  x: number;    // % desde la izquierda
  y: number;    // % desde arriba
  tam: number;  // px de ancho
  anim: string; // animación ya montada: nombre, duración, desfase y bucle
};

type PokemonFondo = {
  id: number;
  img: string;
  x: number;
  y: number;
  tam: number;
  anim: string;
};

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
imports: [IonIcon, IonHeader, IonToolbar,
  IonTitle, IonContent, IonButton,IonGrid,IonRow,IonCol, IonProgressBar],
})
export class HomePage implements OnInit {

ngOnInit(){
  this.numero_conta = Number(localStorage.getItem('clicks')) || 0;
  this.bonusMedallas = Math.round((multiplicadorMedallas() - 1) * 100) / 100;
  this.multTotal = multiplicadorTotal();
  this.multBolas = multiplicadorBolas();

  const gacha = JSON.parse(localStorage.getItem('gacha') ?? '{"tiradas":0,"aciertos":0}');
  this.gachaTiradas = gacha.tiradas;
  this.gachaAciertos = gacha.aciertos;

  // Leer inventario guardado y asignarlo a la propiedad de la clase
  const guardado = localStorage.getItem('inventario');
  this.inventario = JSON.parse(guardado ?? '[]');

  // Pokémon capturados: array propia con su propia clave en localStorage
  const guardados = localStorage.getItem('pokemons');
  this.pokemons = JSON.parse(guardados ?? '[]');

  // Pokémon antiguos que quedaron en el inventario (mismo criterio que equipo)
  const viejos = this.inventario.filter(
    i => i.tipo === 'pokemon' || (i.descripccion ?? '').startsWith('Pokédex #')
  );
  this.pokemons = [...this.pokemons, ...viejos].map(p => {
    const ps_max = p.ps_max ?? pokedex.find(f => f.name === p.name)?.ps ?? 100;
    return { ...p, ps_max, ps_actual: p.ps_actual ?? ps_max };
  });

  // Medallas obtenidas (guardadas como texto o como {nombre, foto})
  const medallasGuardadas: any[] = JSON.parse(localStorage.getItem('medallas') ?? '[]');
  this.medallas = (entrenadores as any).entrenadores
    .filter((e: any) => medallasGuardadas.some((m: any) =>
      typeof m === 'string' ? m === e.medalla_nombre : m.nombre === e.medalla_nombre
    ))
    .map((e: any) => ({
      nombre: e.medalla_nombre,
      foto: e.recompensa,
      bonus: e.multiplicador,
      bonusRep: e.multiplicador * FACTOR_REPETIDA,
      cantidad: cantidadMedalla(e.medalla_nombre),
    }));

  // Fondo de Pokémon capturados: una imagen por Pokémon del gacha
  const pkmFondo: PokemonFondo[] = [];
  this.pokemons.forEach((p, i) => {
    const dur = 6 + Math.random() * 4;
    const delay = -Math.random() * dur;
    pkmFondo.push({
      id: i,
      img: p.img_url,
      x: Math.random() * 84,
      y: Math.random() * 84,
      tam: 72 + Math.random() * 48,
      anim: `flotarPkm ${dur}s ease-in-out ${delay}s infinite alternate`,
    });
  });
  this.pokemonsFondo = pkmFondo;

  // Fondo decorativo: posiciones aleatorias calculadas solo una vez
  const fotos: BolaFondo[] = [];
  for (let i = 0; i < 10; i++) {
    // Las 5 bolas se reparten en las 10 casillas (5 x 2)
    const bola = catalogo.pokemons[i % catalogo.pokemons.length];
    const dur = 7 + Math.random() * 5;
    // Negativo: arranca a mitad de ciclo para que no se muevan al unísono
    const delay = -Math.random() * dur;
    fotos.push({
      id: i,
      name: bola.name,
      rareza: bola.rareza,
      img: bola.img_url,
      // Hasta ~84% para que la foto no se salga de la pantalla
      x: Math.random() * 84,
      y: Math.random() * 84,
      tam: 44 + Math.random() * 40,
      anim: `flotarFoto ${dur}s ease-in-out ${delay}s infinite alternate`,
    });
  }
  this.bolasFondo = fotos;

  // Solo mostrar si hay algo, para no romper en el primer arranque
  if (this.inventario.length > 0) {
    console.log(this.inventario[0].name);
  }
}

  readonly message = signal('This modal example uses the modalController to present and dismiss modals.');

  // Estado de la animación de revelación del gacha
  mostrarGacha = signal(false);
  pokemonGanado: any = null;

  private toastController = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);
  private modalCtrl = inject(ModalController);

  constructor() {
    addIcons({cart, paw, cube, trophy, book});
  }

  numero_conta:number = 0;
  x2:boolean = false;
  available_items: any[]= [] //Items from JSON
  inventario: any[]= [] //Bought Items 
  items:any = [];
  pokemons:any[] = [];
  // Fotos flotantes del fondo (posiciones fijas desde ngOnInit)
  bolasFondo: BolaFondo[] = [];
  // Pokémon capturados flotando en el fondo
  pokemonsFondo: PokemonFondo[] = [];
  // Medallas obtenidas, para el panel de la esquina izquierda
  medallas: { nombre: string; foto: string; bonus: number; bonusRep: number; cantidad: number }[] = [];
  // Números flotantes de clicks
  clicksAnim: { id: number; x: number; y: number; valor: number }[] = [];
  private clickAnimId = 0;

  //Modificaciones
  // Clicks que da cada pulsación: 1 + medallas + bolas del inventario
  multTotal:number = 1;
  // Bonus que dan las medallas, para el título del panel
  bonusMedallas:number = 0;
  // Bonus que dan las bolas del inventario (suma de cantidad x multiplicador)
  multBolas:number = 0;

  // Estadísticas: tiradas del gacha y cuántas han dado Pokémon
  gachaTiradas:number = 0;
  gachaAciertos:number = 0;
  totalPokedex:number = pokedex.length;

  get pokemonsUnicos(): number {
    return new Set(this.pokemons.map(p => p.name)).size;
  }
  
  async MostratMensaje(txt:string) {
    const toast = await this.toastController.create({
      message: txt,
      duration: 1500,
      position: 'top',
    });

    await toast.present();
  }

  contador(){
    //Incrementar el contador los click
    this.numero_conta = this.numero_conta + this.multTotal;
    this.updateLocal();

    // Número flotante que muestra el valor del click
    const id = ++this.clickAnimId;
    this.clicksAnim = [...this.clicksAnim, {
      id,
      x: 40 + Math.random() * 20,
      y: 40 + Math.random() * 20,
      valor: this.multTotal,
    }];
    setTimeout(() => {
      this.clicksAnim = this.clicksAnim.filter(c => c.id !== id);
      this.cdr?.detectChanges?.();
    }, 900);
  }

  MostrarGeo(valor: number): string {
    return MostrarGeo(valor);
  }

  restarClick(num_clicks: number){
    this.numero_conta = this.numero_conta - num_clicks;
    this.updateLocal();
  }

  updateLocal(){
    localStorage.setItem('clicks', String(this.numero_conta.toFixed(1)));
  }

  // Objetos del inventario que quedan en stock (los Pokémon ya salen en Equipo)
  get objetos(): any[] {
    return this.inventario
      .filter(i => i.tipo !== 'pokemon' && !(i.descripccion ?? '').startsWith('Pokédex #') && i.cantidad > 0)
      .map(i => ({ ...i, multiplicador: bonusDe(i) }));
  }

  ratio(p: any): number {
    return p.ps_max > 0 ? p.ps_actual / p.ps_max : 0;
  }

  colorVida(p: any): string {
    const r = this.ratio(p);
    return r > 0.5 ? 'success' : r > 0.2 ? 'warning' : 'danger';
  }

  revivir(p: any) {
    const item = this.inventario.find(i => i.name === 'Revivir');
    if (!item || item.cantidad <= 0) {
      this.MostratMensaje('Debes comprar Revivir');
      return;
    }
    item.cantidad -= 1;
    p.ps_actual = p.ps_max;
    this.guardarEquipo();
  }

  curar(p: any, tipo: 'pocion' | 'super') {
    if ((p.ps_actual ?? 0) >= (p.ps_max ?? 0)) {
      this.MostratMensaje('El Pokémon ya está al máximo de PS');
      return;
    }
    const nombre = tipo === 'pocion' ? 'Poción' : 'Poción Super';
    const item = this.inventario.find(i => i.name === nombre);
    if (!item || item.cantidad <= 0) {
      this.MostratMensaje(`Debes comprar ${nombre}`);
      return;
    }
    item.cantidad -= 1;
    const cura = tipo === 'pocion' ? 20 : 50;
    p.ps_actual = Math.min(p.ps_max, (p.ps_actual ?? 0) + cura);
    this.guardarEquipo();
  }

  private guardarEquipo() {
    this.inventario = [...this.inventario];
    this.pokemons = [...this.pokemons];
    localStorage.setItem('inventario', JSON.stringify(this.inventario));
    localStorage.setItem('pokemons', JSON.stringify(this.pokemons));
  }

  async openShop() {
    let compro = false;

    const modal = await this.modalCtrl.create({
      component: ShopComponent,
      componentProps: {
        alComprar: (data: any, role: string) => {
          compro = true;
          return this.procesarCompra(data, role);
        },
      },
    });
    await modal.present();
    await modal.onWillDismiss();

    // Al cerrar, recarga solo si se ha comprado algo
    if (compro) {
      window.location.reload();
    }
  }

  private async procesarCompra(data: any, role: string): Promise<{ ganado: any } | undefined> {
    let resultado: { ganado: any } | undefined;

    // Se descuenta el precio antes del gacha, del toast o de cualquier cosa que falle abajo.
    this.restarClick(data.price);

      if(role == "buy"){
        //Objeto del item comprado
          const existente = this.inventario.find(i => i.name === data.name);

          if (existente) {
            // Ya lo tengo: solo sumo 1 a la cantidad
            existente.cantidad += 1;
          } else {
            // No lo tengo: lo añado nuevo con cantidad 1
            this.inventario.push({
              name: data.name,
              multiplicador: data.multiplicador,
              descripccion: data.explicacion,
              cantidad: 1,
              img_url: data.img_url
            });
          }
          this.inventario = [...this.inventario];
      }else if(role == "buy_pokemon"){
        // Gacha: se tira la probabilidad de la Mystery Ball

        //calculo el numero ramdom solo se actua en caso de q no sea mayor a la probabilad q tiene el data.probabilidad
        const acierto = Math.random() * 100 < data.probabilidad;

        const gacha = JSON.parse(localStorage.getItem('gacha') ?? '{"tiradas":0,"aciertos":0}');
        gacha.tiradas += 1;
        if (acierto) gacha.aciertos += 1;
        localStorage.setItem('gacha', JSON.stringify(gacha));
        this.gachaTiradas = gacha.tiradas;
        this.gachaAciertos = gacha.aciertos;

        if (acierto) {
          // Pokémon aleatorio del tramo que toca a esta bola

          //comprueba el tipo de tier y los coje
          const pool = pokedex.filter(p => p.tier === data.pool);

          //mira la lista de los cantididatos y en caso de q no haya candidatos cogera todos los pokemos
          const candidatos = pool.length > 0 ? pool : pokedex;

          //coge el ganador sobre la lista de candidatos
          const ganado = candidatos[Math.floor(Math.random() * candidatos.length)];

          // Tirada shiny: esta Mystery Ball tiene su propia probabilidad
          const esShiny = Math.random() * 100 < data.shiny;
          const imgPokemon = esShiny ? `${SPRITE_URL}shiny/${ganado.id}.png` : `${SPRITE_URL}${ganado.id}.png`;

          const existente = this.pokemons.find(i => i.name === ganado.name);

          if (existente) {
            console.log('el pokemon ya lo tienes vamos a convertirlo en clicks')
            existente.cantidad += 1;
            // Si el repetido es shiny, la entrada pasa a mostrar solo el shiny
            if (esShiny && !existente.shiny) {
              existente.shiny = true;
              existente.img_url = imgPokemon;
            }
          } else {
            //anadir el campo fecha
            this.pokemons.push({
              name: ganado.name,
              tipo: 'pokemon',
              // Tipo de combate y vida, salen del pokemon ganado (pokedex),
              // NO de la Mystery Ball (data), que solo es la caja del gacha
              tipo_combate: ganado.tipo,
              ps_max: ganado.ps,
              ps_actual: ganado.ps,
              descripccion: `Pokédex #${ganado.id} · ${data.name}`,
              cantidad: 1,
              shiny: esShiny,
              img_url: imgPokemon
            });
          }
          resultado = {
            ganado: {
              name: ganado.name,
              id: ganado.id,
              img_url: imgPokemon,
              shiny: esShiny,
            },
          };
        } else {
          // Misma animación de revelación, pero indicando que no salió nada
          resultado = { ganado: null };
        }
      }else {
        console.log("algo ha salido mal")
        return;
      }

      this.pokemons = [...this.pokemons];
      localStorage.setItem('inventario', JSON.stringify(this.inventario));

      // Los Pokémon capturados se guardan en su propia clave
      localStorage.setItem('pokemons', JSON.stringify(this.pokemons));


      return resultado;
    }

  async openInventario() {
    const modal = await this.modalCtrl.create({
      component: InventarioComponent,
    });
    await modal.present();
  }

  async openPokedex() {
    const modal = await this.modalCtrl.create({
      component: PokedexComponent,
    });
    await modal.present();
  }

  async openCombatir() {
    const modal = await this.modalCtrl.create({
      component: CombatirComponent,
    });
    await modal.present();
    // Al cerrar, recarga para que el inicio lea la vida, medallas y multiplicador nuevos
    await modal.onWillDismiss();
    window.location.reload();
  }

  anadirLocalStore(nombre: any,valor: any){
    localStorage.setItem(String(nombre), String(valor))
  }
}
