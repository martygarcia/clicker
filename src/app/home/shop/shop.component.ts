import { Component, OnInit, inject } from '@angular/core';
import { IonGrid, IonCol, IonRow, IonButton, IonTitle, ModalController,InfiniteScrollCustomEvent,
  IonAvatar,
  IonContent,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonPopover,
  IonTab,
  IonTabBar,
  IonTabButton,
  IonTabs, } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bag, paw } from 'ionicons/icons';
import data from '../../../assets/data/items.json'

type ShopItem = {
  key: string;
  name: string;
  description: string;
  price: number;
  // Opcional: algunos objetos del JSON no traen imagen propia
  img_url?: string;
};

@Component({
  selector: 'app-shop',
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.scss'],
  imports: [IonGrid, IonCol, IonRow, IonButton, IonTitle,
  IonAvatar,
  IonContent,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonPopover,
  IonTab,
  IonTabBar,
  IonTabButton,
  IonTabs],
})
export class ShopComponent implements OnInit {

  name!: string;
  items: ShopItem[] = [];
  clicks: number = 0;

  // Key del item cuya vista previa (popover) está abierta por toque/click.
  // Con ratón no se usa: el hover nativo del popover gestiona su apertura.
  previewAbierto: string | null = null;

  // Catálogo completo en memoria (de aquí se van repartiendo las páginas)
  private todos: ShopItem[] = [];
  private pageSize = 8;

  private modalCtrl = inject(ModalController);

  constructor() {
    // Iconos de la barra de pestañas (Items / Pokemons)
    addIcons({ bag, paw });
  }

  ngOnInit() {
    // 10 items únicos del JSON: los paginamos de 8 en 8 para que, al llegar
    // al final de la lista, el infinite scroll cargue los 2 que faltan.
    this.todos = data.items.map((item, indice) => ({
      ...item,
      key: `${indice}`,
    }));

    this.items = this.todos.slice(0, this.pageSize);
    this.clicks = Number(localStorage.getItem('clicks'));
  }

  onIonInfinite(event: InfiniteScrollCustomEvent) {
    const inicio = this.items.length;
    const siguientes = this.todos.slice(inicio, inicio + this.pageSize);

    this.items = [...this.items, ...siguientes];

    // Si ya no queda nada, apagamos el infinite scroll
    if (siguientes.length < this.pageSize) {
      event.target.disabled = true;
    }
    event.target.complete();
  }


  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  // Al pasar el ratón por CUALQUIER fila se olvida la vista previa abierta
  // por toque/click: así nunca hay dos carteles a la vez (una por el toque
  // y otra por el hover nativo). El hover de esta fila la abrirá él solo.
  alEntrar() {
    this.previewAbierto = null;
  }

  // Tocar/clicar la fila abre la vista previa y volver a tocarla la cierra.
  // Con ratón no hace falta nada: el hover nativo (triggerAction="hover")
  // la abre y la cierra directamente al salir del cursor.
  alTocar(key: string) {
    this.previewAbierto = this.previewAbierto === key ? null : key;
  }

  buyItem(item: ShopItem){
    return this.modalCtrl.dismiss(item, 'buy');
  }

  // confirm() {
  //   return this.modalCtrl.dismiss(this.name, 'confirm');
  // }
}