import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // Upload
  uploadReport(file: File, reportDate: string, labName?: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('report_date', reportDate);
    if (labName) formData.append('lab_name', labName);
    return this.http.post<any>('/api/upload', formData);
  }

  // Lab Reports
  getLabReports() {
    return this.http.get<any[]>('/api/lab-reports');
  }

  getLabReport(id: number) {
    return this.http.get<any>(`/api/lab-reports/${id}`);
  }

  deleteLabReport(id: number, deleteReadings?: boolean) {
    const url = deleteReadings
      ? `/api/lab-reports/${id}?deleteReadings=true`
      : `/api/lab-reports/${id}`;
    return this.http.delete(url);
  }

  getLabReportFile(id: number) {
    return this.http.get(`/api/lab-reports/${id}/file`, { responseType: 'blob' });
  }

  // Biomarkers
  getBiomarkers() {
    return this.http.get<any[]>('/api/biomarkers');
  }

  getBiomarker(id: number) {
    return this.http.get<any>(`/api/biomarkers/${id}`);
  }

  updateBiomarker(id: number, data: { displayName?: string; category?: string; description?: string }) {
    return this.http.put(`/api/biomarkers/${id}`, data);
  }

  deleteBiomarker(id: number) {
    return this.http.delete(`/api/biomarkers/${id}`);
  }

  deleteAllBiomarkers() {
    return this.http.delete('/api/biomarkers');
  }

  mergeBiomarkers(sourceBiomarkerIds: number[], targetBiomarkerId: number, newDisplayName: string) {
    return this.http.post('/api/biomarkers/merge', {
      source_biomarker_ids: sourceBiomarkerIds,
      target_biomarker_id: targetBiomarkerId,
      new_display_name: newDisplayName,
    });
  }

  exportBiomarkersCsv() {
    return this.http.get('/api/biomarkers/export', {
      params: { format: 'csv' },
      responseType: 'blob',
    });
  }

  // Readings
  getReadings(biomarkerId: number) {
    return this.http.get<any[]>(`/api/biomarkers/${biomarkerId}/readings`);
  }

  createReading(data: {
    biomarkerId: number;
    value: number;
    unit?: string;
    readingDate: string;
    referenceMin?: number;
    referenceMax?: number;
    notes?: string;
  }) {
    return this.http.post('/api/readings', data);
  }

  updateReading(id: number, data: any) {
    return this.http.put(`/api/readings/${id}`, data);
  }

  deleteReading(id: number) {
    return this.http.delete(`/api/readings/${id}`);
  }

  // Dashboard
  getDashboardSummary() {
    return this.http.get<any>('/api/dashboard/summary');
  }

  // Suggestions
  getSuggestions() {
    return this.http.get<any[]>('/api/suggestions');
  }

  dismissSuggestion(id: number) {
    return this.http.post(`/api/suggestions/${id}/dismiss`, {});
  }

  // Profile
  updateProfile(data: { name: string }) {
    return this.http.put('/api/auth/profile', data);
  }
}
