import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { MergeDialogComponent } from './merge-dialog';
import { UploadDialogComponent } from '../../shared/upload-dialog';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog';

@Component({
  selector: 'app-biomarkers',
  imports: [
    RouterLink,
    FormsModule,
    DecimalPipe,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatCheckboxModule,
    MatChipsModule,
    MatDialogModule,
  ],
  template: `
    <div class="biomarkers-page">
      <div class="sticky-toolbar">
      <div class="header">
        <mat-form-field
          appearance="outline"
          class="search-field"
          subscriptSizing="dynamic"
        >
          <mat-label>Search biomarkers</mat-label>
          <input
            matInput
            [(ngModel)]="searchTerm"
            (ngModelChange)="onSearch()"
          />
          <mat-icon matPrefix>search</mat-icon>
        </mat-form-field>
        @if (selectedIds().size >= 2) {
          <button mat-flat-button color="accent" (click)="openMergeDialog()">
            <mat-icon>merge_type</mat-icon>
            Merge Selected ({{ selectedIds().size }})
          </button>
        }
        <button mat-stroked-button (click)="exportCsv()">
          <mat-icon>download</mat-icon> Export CSV
        </button>
        <button mat-stroked-button class="delete-btn" (click)="deleteAll()">
          <mat-icon>delete_forever</mat-icon> Delete All
        </button>
      </div>

      <!-- Category Filter Chips -->
      @if (allCategories().length > 1) {
        <mat-chip-set class="category-filters">
          <mat-chip
            [class.selected]="!selectedCategory()"
            (click)="selectCategory(null)"
            >All</mat-chip
          >
          @for (cat of allCategories(); track cat) {
            <mat-chip
              [class.selected]="selectedCategory() === cat"
              (click)="selectCategory(cat)"
              >{{ cat }}</mat-chip
            >
          }
        </mat-chip-set>
      }
      </div>

      @for (group of groupedBiomarkers(); track group.category) {
        <h3 class="category-header">{{ group.category }}</h3>
        <mat-card class="table-card">
          <table mat-table [dataSource]="group.items">
            <ng-container matColumnDef="select">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let bm">
                <mat-checkbox
                  [checked]="selectedIds().has(bm.id)"
                  (change)="toggleSelect(bm.id)"
                ></mat-checkbox>
              </td>
            </ng-container>
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Name</th>
              <td mat-cell *matCellDef="let bm">
                <a [routerLink]="['/biomarkers', bm.id]" class="bm-link">{{
                  bm.display_name
                }}</a>
              </td>
            </ng-container>
            <ng-container matColumnDef="latest">
              <th mat-header-cell *matHeaderCellDef>Latest Value</th>
              <td mat-cell *matCellDef="let bm">
                @if (bm.latest_reading) {
                  {{ bm.latest_reading.value | number: '1.1-2' }}
                  {{ bm.latest_reading.unit || bm.unit }}
                } @else {
                  -
                }
              </td>
            </ng-container>
            <ng-container matColumnDef="readings">
              <th mat-header-cell *matHeaderCellDef>Readings</th>
              <td mat-cell *matCellDef="let bm">{{ bm.reading_count }}</td>
            </ng-container>
            <ng-container matColumnDef="unit">
              <th mat-header-cell *matHeaderCellDef>Unit</th>
              <td mat-cell *matCellDef="let bm">{{ bm.unit || '-' }}</td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
          </table>
        </mat-card>
      }

      @if (!biomarkers() || biomarkers()!.length === 0) {
        <mat-card class="empty-card">
          <mat-icon>science</mat-icon>
          <p>No biomarkers yet. Upload a lab report to get started.</p>
          <button mat-flat-button color="primary" (click)="openUploadDialog()">
            Upload Report
          </button>
        </mat-card>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .biomarkers-page {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .sticky-toolbar {
      position: sticky;
      top: -24px;
      z-index: 2;
      background: var(--mat-sys-surface, #fff);
      margin: -24px -24px 0;
      padding: 24px 24px 8px;
    }
    .header {
      display: flex;
      gap: 16px;
      align-items: center;
    }
    .search-field {
      flex: 1;
    }
    .category-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
    }
    .category-filters mat-chip {
      cursor: pointer;
    }
    .category-filters mat-chip.selected {
      background: #3f51b5;
      color: white;
    }
    .category-header {
      margin: 16px 0 4px;
      color: #666;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .table-card {
      padding: 0;
      overflow: hidden;
    }
    table {
      width: 100%;
    }
    .bm-link {
      color: #3f51b5;
      text-decoration: none;
      font-weight: 500;
    }
    .bm-link:hover {
      text-decoration: underline;
    }
    .empty-card {
      padding: 48px;
      text-align: center;
    }
    .empty-card mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #ccc;
    }
    .delete-btn {
      color: var(--mat-sys-error);
    }
  `,
})
export class BiomarkersComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);

  biomarkers = signal<any[] | null>(null);
  searchTerm = '';
  private searchSignal = signal('');
  selectedIds = signal(new Set<number>());
  selectedCategory = signal<string | null>(null);
  displayedColumns = ['select', 'name', 'latest', 'readings', 'unit'];

  allCategories = computed(() => {
    const all = this.biomarkers();
    if (!all) return [];
    const cats = new Set<string>();
    for (const bm of all) {
      cats.add(bm.category || 'Uncategorized');
    }
    return [...cats].sort();
  });

  filteredBiomarkers = computed(() => {
    const all = this.biomarkers();
    if (!all) return [];
    let filtered = all;
    const searchTerm = this.searchSignal();
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter((b: any) =>
        b.display_name.toLowerCase().includes(term),
      );
    }
    const cat = this.selectedCategory();
    if (cat) {
      filtered = filtered.filter(
        (b: any) => (b.category || 'Uncategorized') === cat,
      );
    }
    return filtered;
  });

  groupedBiomarkers = computed(() => {
    const filtered = this.filteredBiomarkers();
    const groups = new Map<string, any[]>();
    for (const bm of filtered) {
      const cat = bm.category || 'Uncategorized';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat)!.push(bm);
    }
    return [...groups.entries()]
      .map(([category, items]) => ({ category, items }))
      .sort((a, b) => a.category.localeCompare(b.category));
  });

  ngOnInit() {
    this.loadBiomarkers();
  }

  loadBiomarkers() {
    this.api.getBiomarkers().subscribe({
      next: (data) => this.biomarkers.set(data),
    });
  }

  onSearch() {
    this.searchSignal.set(this.searchTerm);
  }

  selectCategory(cat: string | null) {
    this.selectedCategory.set(this.selectedCategory() === cat ? null : cat);
  }

  toggleSelect(id: number) {
    const current = new Set(this.selectedIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    this.selectedIds.set(current);
  }

  openMergeDialog() {
    const selected = this.biomarkers()!.filter((b: any) =>
      this.selectedIds().has(b.id),
    );
    const dialogRef = this.dialog.open(MergeDialogComponent, {
      width: '500px',
      data: { biomarkers: selected },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.selectedIds.set(new Set());
        this.loadBiomarkers();
      }
    });
  }

  openUploadDialog() {
    const dialogRef = this.dialog.open(UploadDialogComponent, {
      width: '700px',
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadBiomarkers();
      }
    });
  }

  deleteAll() {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete All Biomarkers',
        message:
          'Are you sure you want to delete ALL biomarkers? This action cannot be undone.',
        confirmText: 'Delete',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.api.deleteAllBiomarkers().subscribe({
          next: () => this.loadBiomarkers(),
        });
      }
    });
  }

  exportCsv() {
    this.api.exportBiomarkersCsv().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'biomarkers-export.csv';
        a.click();
        window.URL.revokeObjectURL(url);
      },
    });
  }
}
