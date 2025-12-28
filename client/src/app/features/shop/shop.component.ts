import { Component, inject, OnInit } from '@angular/core';
import { ShopService } from '../../core/services/shop.service';
import { Product } from '../../shared/models/product';
import { MatCard } from '@angular/material/card'
import { MatDialog } from '@angular/material/dialog'
import { ProductItemComponent } from './product-item/product-item.component';
import { FiltersDialogComponent } from './filters-dialog/filters-dialog.component';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { MatListOption, MatSelectionList, MatSelectionListChange } from '@angular/material/list';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { ShopParams } from '../../shared/models/shopParams';
import { Pagination } from '../../shared/models/pagination';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-shop',
  imports: [
    FormsModule,
    MatButton,
    // MatCard,
    MatIcon,
    MatListOption,
    MatMenu,
    MatMenuTrigger,
    MatPaginator,
    MatSelectionList,
    ProductItemComponent,
    MatIconButton
],
  templateUrl: './shop.component.html',
  styleUrl: './shop.component.scss',
})
export class ShopComponent implements OnInit {
  private shopService = inject(ShopService);
  private dialogService = inject(MatDialog);
  public products?: Pagination<Product>;
  public sortOptions = [
    { name: 'Alphabetical', value: 'name'},
    { name: 'Price: Low-High', value: 'priceAsc'},
    { name: 'Price: High-Low', value: 'priceDesc'},
  ]

  public shopParams = new ShopParams();
  public pageSizeOptions = [5, 10, 15, 20];

  ngOnInit(): void {
    this.initShop();
  }

  private initShop(): void {
    this.shopService.getBrands();
    this.shopService.getTypes();
    this.getProducts();
  }
  
  private getProducts(): void {
    // http obervables automatically unsubscribes
    this.shopService.getProducts(this.shopParams).subscribe({
      next: response => {
        this.products = response;
      },
      error: error => console.error(error)
    })
  }

  public onSearchChange(): void {
    this.shopParams.pageNumber = 1;
    this.getProducts();
  }

  public onSortChange(event: MatSelectionListChange): void {
    const selectedOption = event.options[0];
    if (selectedOption) {
      this.shopParams.sort = selectedOption.value;
      this.shopParams.pageNumber = 1;
      this.getProducts();
      console.log(this.shopParams.sort);
    }
  }

  public openFiltersDialog(): void {
    const dialogRef = this.dialogService.open(FiltersDialogComponent, {
      minWidth: '500px',
      data: {
        selectedBrands: this.shopParams.brands,
        selectedTypes: this.shopParams.types
      }
    });

    dialogRef.afterClosed().subscribe({
      next: result => {
        if (result) {
          console.log(result);
          this.shopParams.brands = result.selectedBrands;
          this.shopParams.types = result.selectedTypes;
          this.shopParams.pageNumber = 1;
          this.getProducts();
        }
      }
    })
  }

  public handelPageEvent(event: PageEvent): void {
    this.shopParams.pageNumber = event.pageIndex + 1;
    this.shopParams.pageSize = event.pageSize;
    this.getProducts();
  }
}
