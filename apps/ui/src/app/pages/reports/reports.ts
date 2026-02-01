import { Component, inject, signal, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ApiService } from '../../services/api.service';
import { UploadDialogComponent } from '../../shared/upload-dialog';
import { DeleteReportDialogComponent } from '../../shared/delete-report-dialog';

@Component({
  selector: 'app-reports',
  imports: [
    DatePipe,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
  ],
  template: `
    <div class="reports-page">
      <div class="header">
        <h2>Lab Reports</h2>
        <button mat-flat-button color="primary" (click)="openUploadDialog()">
          <mat-icon>upload_file</mat-icon> Upload New
        </button>
      </div>

      @if (reports() && reports()!.length > 0) {
        <mat-card>
          <table mat-table [dataSource]="reports()!">
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Report Date</th>
              <td mat-cell *matCellDef="let r">
                <a [routerLink]="['/reports', r.id]" class="report-link">
                  {{ r.reportDate | date:'mediumDate' }}
                </a>
              </td>
            </ng-container>
            <ng-container matColumnDef="lab">
              <th mat-header-cell *matHeaderCellDef>Lab</th>
              <td mat-cell *matCellDef="let r">{{ r.labName || '-' }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let r">
                <span [class]="'status-' + r.processingStatus">{{ r.processingStatus }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="readings">
              <th mat-header-cell *matHeaderCellDef>Readings</th>
              <td mat-cell *matCellDef="let r">{{ r._count?.readings || 0 }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let r">
                <button mat-icon-button (click)="deleteReport(r)">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"></tr>
          </table>
        </mat-card>
      } @else {
        <mat-card class="empty">
          <mat-icon>description</mat-icon>
          <p>No lab reports yet.</p>
          <button mat-flat-button color="primary" (click)="openUploadDialog()">Upload Your First Report</button>
        </mat-card>
      }
    </div>
  `,
  styles: `
    .reports-page { display: flex; flex-direction: column; gap: 16px; }
    .header { display: flex; justify-content: space-between; align-items: center; }
    h2 { margin: 0; }
    table { width: 100%; }
    .report-link { color: #3f51b5; text-decoration: none; font-weight: 500; }
    .report-link:hover { text-decoration: underline; }
    .status-completed { color: #4caf50; }
    .status-processing { color: #ff9800; }
    .status-failed { color: #f44336; }
    .status-pending { color: #999; }
    .empty { padding: 48px; text-align: center; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: #ccc; }
  `,
})
export class ReportsComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  reports = signal<any[] | null>(null);
  columns = ['date', 'lab', 'status', 'readings', 'actions'];

  ngOnInit() {
    this.loadReports();
  }

  loadReports() {
    this.api.getLabReports().subscribe({
      next: (data) => this.reports.set(data),
    });
  }

  openUploadDialog() {
    const dialogRef = this.dialog.open(UploadDialogComponent, { width: '700px' });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadReports();
      }
    });
  }

  deleteReport(report: any) {
    const dialogRef = this.dialog.open(DeleteReportDialogComponent, {
      width: '450px',
      data: {
        reportDate: report.reportDate,
        labName: report.labName,
        readingsCount: report._count?.readings || 0,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result?.confirmed) {
        this.api.deleteLabReport(report.id, result.deleteReadings).subscribe({
          next: () => this.loadReports(),
        });
      }
    });
  }
}
