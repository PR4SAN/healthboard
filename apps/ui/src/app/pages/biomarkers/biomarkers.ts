import { Component, inject, OnInit, signal, computed } from '@angular/core';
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
      <div class="header">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search biomarkers</mat-label>
          <input matInput [(ngModel)]="searchTerm" (ngModelChange)="onSearch()" />
          <mat-icon matPrefix>search</mat-icon>
        </mat-form-field>
        @if (selectedIds().size >= 2) {
          <button mat-flat-button color="accent" (click)="openMergeDialog()">
            <mat-icon>merge_type</mat-icon>
            Merge Selected ({{ selectedIds().size }})
          </button>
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
                <a [routerLink]="['/biomarkers', bm.id]" class="bm-link">{{ bm.display_name }}</a>
              </td>
            </ng-container>
            <ng-container matColumnDef="latest">
              <th mat-header-cell *matHeaderCellDef>Latest Value</th>
              <td mat-cell *matCellDef="let bm">
                @if (bm.latest_reading) {
                  {{ bm.latest_reading.value | number:'1.1-2' }} {{ bm.latest_reading.unit || bm.unit }}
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
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card>
      }

      @if (!biomarkers() || biomarkers()!.length === 0) {
        <mat-card class="empty-card">
          <mat-icon>science</mat-icon>
          <p>No biomarkers yet. Upload a lab report to get started.</p>
          <a mat-flat-button color="primary" routerLink="/upload">Upload Report</a>
        </mat-card>
      }
    </div>
  `,
  styles: `
    .biomarkers-page {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .header {
      display: flex;
      gap: 16px;
      align-items: center;
    }
    .search-field {
      flex: 1;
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
  `,
})
export class BiomarkersComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);

  biomarkers = signal<any[] | null>(null);
  searchTerm = '';
  selectedIds = signal(new Set<number>());
  displayedColumns = ['select', 'name', 'latest', 'readings', 'unit'];

  filteredBiomarkers = computed(() => {
    const all = this.biomarkers();
    if (!all) return [];
    if (!this.searchTerm) return all;
    const term = this.searchTerm.toLowerCase();
    return all.filter((b: any) => b.display_name.toLowerCase().includes(term));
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
    // Triggers computed signal update via searchTerm binding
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
    const selected = this.biomarkers()!.filter((b: any) => this.selectedIds().has(b.id));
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
}
