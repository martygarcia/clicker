import { Component, OnInit, inject } from '@angular/core';
import { IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonButton, IonContent, ModalController } from '@ionic/angular';
import entrenadores from '../../../assets/data/entrenadores.json'
import { FACTOR_REPETIDA, bonusDe, cantidadMedalla, multiplicadorBolas, multiplicadorMedallas, multiplicadorTotal } from '../medallas'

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
  medallas: any[] = [];
  todasMedallas: any[] = [];
  vista: 'inventario' | 'medallas' = 'inventario';
  multTotal = 1;
  bonusMedallas = 0;
  multBolas = 0;

  private modalCtrl = inject(ModalController);

  ngOnInit() {
    const guardado = localStorage.getItem('inventario');
    this.inventario = JSON.parse(guardado ?? '[]').map((i: any) => ({ ...i, multiplicador: bonusDe(i) }));

    const obtenidas = JSON.parse(localStorage.getItem('medallas') ?? '[]');
    this.todasMedallas = (entrenadores as any).entrenadores.map((e: any) => ({
      nombre: e.medalla_nombre,
      foto: e.recompensa,
      descripcion: e.descripcion,
      bonus: e.multiplicador,
      bonusRep: e.multiplicador * FACTOR_REPETIDA,
      obtenida: obtenidas.some((m: any) =>
        typeof m === 'string' ? m === e.medalla_nombre : m.nombre === e.medalla_nombre
      ),
      cantidad: cantidadMedalla(e.medalla_nombre),
    }));
    this.multTotal = multiplicadorTotal();
    this.bonusMedallas = Math.round((multiplicadorMedallas() - 1) * 100) / 100;
    this.multBolas = multiplicadorBolas();
  }

  toggleVista() {
    this.vista = this.vista === 'inventario' ? 'medallas' : 'inventario';
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
}
