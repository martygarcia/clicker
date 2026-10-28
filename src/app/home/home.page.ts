import { Component,OnInit,signal,inject } from '@angular/core';
import { ModalController ,
  IonHeader, IonGrid,IonRow,IonCol,
  IonToolbar, IonTitle, IonContent,
  ToastController ,IonButton,IonIcon } from '@ionic/angular';
import { ShopComponent } from './shop/shop.component'
import { InventarioComponent } from './inventario/inventario.component'
import { addIcons } from 'ionicons';
import { cart } from 'ionicons/icons'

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

  // Solo mostrar si hay algo, para no romper en el primer arranque
  if (this.inventario.length > 0) {
    console.log(this.inventario[0].name);
  }
}

  readonly message = signal('This modal example uses the modalController to present and dismiss modals.');

  private toastController = inject(ToastController);
  private modalCtrl = inject(ModalController);

  constructor() {
    addIcons({cart});
  }

  numero_conta:number = 0;
  x2:boolean = false;
  available_items: any[]= [] //Items from JSON
  inventario: any[]= [] //Bought Items 
  items:any = [];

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

      // Si el usuario pulsa "Cerrar", data viene en null
      if (role !== 'buy' || !data) {
        return;
      }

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

      localStorage.setItem('inventario', JSON.stringify(this.inventario));

      // Efectos del multiplicador del item
      if(data.multiplicador > this.multiplicador){
        localStorage.setItem('multiplicador', String(data.multiplicador.toFixed(1)));
      }

      // Siempre se descuenta el precio
      this.restarClick(data.price);

      window.location.reload();
    }

  async openInventario() {
    const modal = await this.modalCtrl.create({
      component: InventarioComponent,
    });
    await modal.present();
  }

    anadirLocalStore(nombre: any,valor: any){
      localStorage.setItem(String(nombre), String(valor))
    }
}
