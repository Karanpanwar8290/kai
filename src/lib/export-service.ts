'use client';

import { HealthProfile } from '@/hooks/use-health-profile';

/**
 * Converts a health profile object into a CSV string and triggers a browser download.
 */
export function exportProfileToCSV(profile: HealthProfile) {
  const headers = [
    'Category',
    'Field',
    'Value'
  ];

  const rows: string[][] = [];

  // Helper to add rows
  const addSection = (category: string, data: any) => {
    if (!data) return;
    Object.entries(data).forEach(([key, value]) => {
      rows.push([category, key, String(value)]);
    });
  };

  // Flatten the profile
  rows.push(['Identity', 'Name', profile.name || 'N/A']);
  rows.push(['Identity', 'Age', String(profile.age || 'N/A')]);
  rows.push(['Identity', 'Gender', profile.gender || 'N/A']);
  
  if (profile.sleepData) addSection('Sleep', profile.sleepData);
  if (profile.stressData) addSection('Stress', profile.stressData);
  if (profile.nutritionData) addSection('Nutrition', profile.nutritionData);
  if (profile.fitnessData) addSection('Fitness', profile.fitnessData);
  if (profile.cognitiveData) addSection('Cognitive', profile.cognitiveData);
  if (profile.digestiveData) addSection('Digestive', profile.digestiveData);
  if (profile.environmentalData) addSection('Environmental', profile.environmentalData);
  
  rows.push(['Clinical', 'Conditions', (profile.medicalConditions || []).join('; ')]);
  rows.push(['Clinical', 'Medications', (profile.medications || []).join('; ')]);
  rows.push(['Clinical', 'Allergies', (profile.allergies || []).join('; ')]);

  // Generate CSV Content
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  // Trigger Download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Kai_Deep_Health_Audit_${profile.name || 'User'}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
