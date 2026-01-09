import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddCandidateForm from './AddCandidateForm';
import { act } from 'react-dom/test-utils';

// Mock FileUploader since it might be complex
jest.mock('./FileUploader', () => {
  return (props: any) => (
    <input
      data-testid="file-uploader"
      type="file"
      onChange={(e) => {
        if (e.target.files && e.target.files[0]) {
          props.onUpload({ filePath: 'dummy-path.pdf', fileType: 'application/pdf' });
        }
      }}
    />
  );
});

// Mock React DatePicker
jest.mock('react-datepicker', () => {
  return (props: any) => (
    <input
      data-testid="date-picker"
      value={props.selected ? props.selected.toISOString().substring(0, 10) : ''}
      onChange={(e) => props.onChange(new Date(e.target.value))}
    />
  );
});

describe('AddCandidateForm', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the form correctly', () => {
    render(<AddCandidateForm />);

    expect(screen.getByText('Agregar Candidato')).toBeInTheDocument();
    expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/apellido/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByText('Enviar')).toBeInTheDocument();
  });

  it('handles input changes', () => {
    render(<AddCandidateForm />);

    const firstNameInput = screen.getByLabelText(/nombre/i) as HTMLInputElement;
    fireEvent.change(firstNameInput, { target: { value: 'John' } });
    expect(firstNameInput.value).toBe('John');
  });

  it('submits the form successfully', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 201,
      json: async () => ({})
    });

    render(<AddCandidateForm />);

    // Fill required fields
    fireEvent.change(screen.getByLabelText(/nombre/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/apellido/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'john@example.com' } });

    // Submit
    fireEvent.click(screen.getByText('Enviar'));

    await waitFor(() => {
      expect(screen.getByText('Candidato añadido con éxito')).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3010/candidates', expect.objectContaining({
      method: 'POST',
      body: expect.stringContaining('john@example.com')
    }));
  });

  it('handles validation error from server (400)', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 400,
      json: async () => ({ message: 'Email already exists' })
    });

    render(<AddCandidateForm />);

    fireEvent.change(screen.getByLabelText(/nombre/i), { target: { value: 'John' } });
    fireEvent.click(screen.getByText('Enviar'));

    await waitFor(() => {
      expect(screen.getByText(/Datos inválidos: Email already exists/)).toBeInTheDocument();
    });
  });

  it('handles server error (500)', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 500,
      json: async () => ({})
    });

    render(<AddCandidateForm />);

    fireEvent.change(screen.getByLabelText(/nombre/i), { target: { value: 'John' } });
    fireEvent.click(screen.getByText('Enviar'));

    await waitFor(() => {
      expect(screen.getByText('Error al añadir candidato: Error interno del servidor')).toBeInTheDocument();
    });
  });

  it('allows adding and removing education sections', async () => {
    render(<AddCandidateForm />);

    // Add Education
    fireEvent.click(screen.getByText('Añadir Educación'));
    expect(screen.getByPlaceholderText('Institución')).toBeInTheDocument();

    // Remove Education
    fireEvent.click(screen.getByText('Eliminar'));
    expect(screen.queryByPlaceholderText('Institución')).not.toBeInTheDocument();
  });
});
