import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FileDropZone } from './FileDropZone';
import * as dataProcessor from '../../utils/dataProcessor';
import { ReportData } from '../../types/data.types';

// Mock the dataProcessor module
vi.mock('../../utils/dataProcessor', () => ({
  parseFile: vi.fn()
}));

describe('FileDropZone', () => {
  // Компонент помнит загруженные файлы в localStorage. Без очистки файл
  // из предыдущего теста считается дублем и parseFile не вызывается.
  beforeEach(() => {
    try {
      localStorage.clear();
    } catch {
      // в части окружений localStorage недоступен — компонент это переживает
    }
  });

  it('renders upload instructions', () => {
    render(<FileDropZone onDataLoaded={() => {}} />);
    expect(screen.getByText(/Перетащите файлы отчета сюда/)).toBeInTheDocument();
    // expect(screen.getByText('Поддержка XLSX, CSV')).toBeInTheDocument(); // Removed exact match
    expect(screen.getByText(/Поддержка XLSX, CSV/i)).toBeInTheDocument();
  });

  it('calls onDataLoaded when file is selected and parsed successfully', async () => {
    const mockOnDataLoaded = vi.fn();
    const mockRecords = [{ id: '1', nomenclature: 'Test' }];
    const mockMeta = { fileName: 'test.csv', reportMonth: 'Сентябрь' };

    vi.mocked(dataProcessor.parseFile).mockResolvedValue({
      records: mockRecords,
      fileName: mockMeta.fileName,
      reportMonth: mockMeta.reportMonth
    } as ReportData);

    const { container } = render(<FileDropZone onDataLoaded={mockOnDataLoaded} />);

    const file = new File(['content'], 'test.csv', { type: 'text/csv' });

    // Ищем input внутри текущего рендера, а не по всему document:
    // иначе запрос может попасть в DOM предыдущего теста.
    const fileInput = container.querySelector('input[type="file"]');
    if (!fileInput) throw new Error('File input not found');

    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(screen.getByText(/Обработка файла 1 из 1/)).toBeInTheDocument();

    await waitFor(() => {
      expect(mockOnDataLoaded).toHaveBeenCalledWith(mockRecords, mockMeta);
    });
  });

  it('displays error message when parsing fails', async () => {
    vi.mocked(dataProcessor.parseFile).mockRejectedValue(new Error('Invalid format'));

    const { container } = render(<FileDropZone onDataLoaded={() => {}} />);

    const file = new File(['content'], 'test.csv', { type: 'text/csv' });
    const fileInput = container.querySelector('input[type="file"]');
    if (!fileInput) throw new Error('File input not found');

    fireEvent.change(fileInput, { target: { files: [file] } });

    // CI медленнее локальной машины: 1 с по умолчанию не хватало (прогон 48391753506).
    await waitFor(() => {
      expect(screen.getByText(/Invalid format/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });
});
