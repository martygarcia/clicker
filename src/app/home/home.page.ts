import { Component,OnInit,signal,inject,ChangeDetectorRef } from '@angular/core';
import { ModalController ,
  IonHeader, IonGrid,IonRow,IonCol,
  IonToolbar, IonTitle, IonContent,
  ToastController ,IonButton,IonIcon } from '@ionic/angular';
import { ShopComponent } from './shop/shop.component'
import { InventarioComponent } from './inventario/inventario.component'
import { EquipoComponent } from './equipo/equipo.component'
import { CombatirComponent } from './combatir/combatir.component'
import { addIcons } from 'ionicons';
import { cart, paw, cube, trophy } from 'ionicons/icons'
import pokedex from '../../assets/data/pokedex.json'
import catalogo from '../../assets/data/items.json'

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
  IonTitle, IonContent, IonButton,IonGrid,IonRow,IonCol],
})
export class HomePage implements OnInit {

ngOnInit(){
  this.numero_conta = Number(localStorage.getItem('clicks')) || 0;
  this.multiplicador = Number(localStorage.getItem('multiplicador')) || 1;

  // Leer inventario guardado y asignarlo a la propiedad de la clase
  const guardado = localStorage.getItem('inventario');
  this.inventario = JSON.parse(guardado ?? '[]');

  // Pokémon capturados: array propia con su propia clave en localStorage
  const guardados = localStorage.getItem('pokemons');
  this.pokemons = JSON.parse(guardados ?? '[]');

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
    addIcons({cart, paw, cube, trophy});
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
  // Números flotantes de clicks
  clicksAnim: { id: number; x: number; y: number; valor: number }[] = [];
  private clickAnimId = 0;

  //Modificaciones
  multiplicador:number = 0;
  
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
    this.numero_conta = this.numero_conta + this.multiplicador;
    this.updateLocal();

    // Número flotante que muestra el valor del click
    const id = ++this.clickAnimId;
    this.clicksAnim = [...this.clicksAnim, {
      id,
      x: 40 + Math.random() * 20,
      y: 40 + Math.random() * 20,
      valor: this.multiplicador,
    }];
    setTimeout(() => {
      this.clicksAnim = this.clicksAnim.filter(c => c.id !== id);
      this.cdr?.detectChanges?.();
    }, 900);
  }

  MostrarGeo(valor: number): string {
    if (valor < 1e3) {
      return valor.toFixed(1);
    } else if (valor >= 1e3 && valor < 1e6) {
      return (Math.floor(valor / 1e2) / 10).toFixed(1) + 'k';
    } else if (valor >= 1e6 && valor < 1e9) {
      return (Math.floor(valor / 1e5) / 10).toFixed(1) + 'M';
    } else if (valor >= 1e9 && valor < 1e12) {
      return (Math.floor(valor / 1e8) / 10).toFixed(1) + 'B';
    } else if (valor >= 1e12 && valor < 1e15) {
      return (Math.floor(valor / 1e11) / 10).toFixed(1) + 'T';
    } else if (valor >= 1e15 && valor < 1e18) {
      return (Math.floor(valor / 1e14) / 10).toFixed(1) + 'Qa';
    } else if (valor >= 1e18 && valor < 1e21) {
      return (Math.floor(valor / 1e17) / 10).toFixed(1) + 'Qi';
    } else if (valor >= 1e21 && valor < 1e24) {
      return (Math.floor(valor / 1e20) / 10).toFixed(1) + 'Sx';
    } else if (valor >= 1e24 && valor < 1e27) {
      return (Math.floor(valor / 1e23) / 10).toFixed(1) + 'Sp';
    } else if (valor >= 1e27 && valor < 1e30) {
      return (Math.floor(valor / 1e26) / 10).toFixed(1) + 'Oc';
    } else if (valor >= 1e30 && valor < 1e33) {
      return (Math.floor(valor / 1e29) / 10).toFixed(1) + 'No';
    } else {
      return (Math.floor(valor / 1e32) / 10).toFixed(1) + 'Dc';
    }
  }

  restarClick(num_clicks: number){
    this.numero_conta = this.numero_conta - num_clicks;
    this.updateLocal();
  }

  updateLocal(){
    localStorage.setItem('clicks', String(this.numero_conta.toFixed(1)));
  }

  async openShop() {
    const modal = await this.modalCtrl.create({
      component: ShopComponent,
    });
      modal.present();

      const { data, role } = await modal.onWillDismiss();

      // Si el usuario pulsa "Cerrar", no es compra: no se paga nada
      if (role !== 'buy' && role !== 'buy_pokemon') {
        return;
      }

      // antes del gacha, del toast o de cualquier cosa que falle abajo.
      this.restarClick(data.price);

      // Mensaje del gacha, que se mostrará al final con todo ya guardado
      let mensajeResultado = '';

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

        if (acierto) {
          // Pokémon aleatorio del tramo que toca a esta bola

          //comprueba el tipo de tier y los coje
          const pool = pokedex.filter(p => p.tier === data.pool);

          //mira la lista de los cantididatos y en caso de q no haya candidatos cogera todos los pokemos
          const candidatos = pool.length > 0 ? pool : pokedex;

          //coge el ganador sobre la lista de candidatos
          const ganado = candidatos[Math.floor(Math.random() * candidatos.length)];

          const existente = this.pokemons.find(i => i.name === ganado.name);

          if (existente) {
            console.log('el pokemon ya lo tienes vamos a convertirlo en clicks')
            existente.cantidad += 1;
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
              img_url: `${SPRITE_URL}${ganado.id}.png`
            });
          }
          mensajeResultado = `¡Ha salido ${ganado.name}!`;

          // Dispara la animación de revelación en pantalla
          this.pokemonGanado = {
            name: ganado.name,
            id: ganado.id,
            img_url: `${SPRITE_URL}${ganado.id}.png`,
          };
          this.mostrarGacha.set(true);
        } else {
          mensajeResultado = 'La Mystery Ball estaba vacía...';

          // Misma animación de revelación, pero indicando que no salió nada
          this.pokemonGanado = null;
          this.mostrarGacha.set(true);
        }
      }else {
        console.log("algo ha salido mal")
        return;
      }

      this.pokemons = [...this.pokemons];
      localStorage.setItem('inventario', JSON.stringify(this.inventario));

      // Los Pokémon capturados se guardan en su propia clave
      localStorage.setItem('pokemons', JSON.stringify(this.pokemons));

      // Efectos del multiplicador del item
      if(data.multiplicador > this.multiplicador){
        localStorage.setItem('multiplicador', String(data.multiplicador.toFixed(1)));
      }

      // El resultado del gacha se muestra ya con inventario y clicks
      // guardados, y después se recarga (con un pequeño retraso para que
      // se vea la animación de revelación)
      if (mensajeResultado) {
        await this.MostratMensaje(mensajeResultado);
      }

      // Compra normal: recarga inmediata. Gacha: espera a que se vea
      // la animación de revelación antes de recargar.
      // Gacha con Pokémon: 2.2s para la animación. Gacha vacío: solo lo que
      // dura el toast (1.5s). Compra normal: inmediato.
      let delay = 0;
      if (role === 'buy_pokemon') {
        delay = this.pokemonGanado ? 2200 : 1500;
      }
      if (delay === 0) {
        this.cdr.detectChanges();
      } else {
        setTimeout(() => this.cdr.detectChanges(), delay);
      }
    }

  async openInventario() {
    const modal = await this.modalCtrl.create({
      component: InventarioComponent,
    });
    await modal.present();
  }

  async openEquipo() {
    const modal = await this.modalCtrl.create({
      component: EquipoComponent,
    });
    await modal.present();
  }

  async openCombatir() {
    const modal = await this.modalCtrl.create({
      component: CombatirComponent,
    });
    await modal.present();
  }

  anadirLocalStore(nombre: any,valor: any){
    localStorage.setItem(String(nombre), String(valor))
  }
}
