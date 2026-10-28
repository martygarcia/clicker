import { Component, OnInit, inject } from '@angular/core';
import { IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonButton, IonContent, ModalController } from '@ionic/angular';


@Component({
  selector: 'app-inventario',
  templateUrl: './inventario.component.html',
  styleUrls: ['./inventario.component.scss'],
  imports: [IonButton, IonContent, IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle],
})
export class InventarioComponent implements OnInit {

  inventario: any[] = [];

  private modalCtrl = inject(ModalController);

  ngOnInit() {
    // Leemos el inventario guardado. Si no hay nada, usamos un array vacío.
    const guardado = localStorage.getItem('inventario');
    this.inventario = JSON.parse(guardado ?? '[]');
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
}
