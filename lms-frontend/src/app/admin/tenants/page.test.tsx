import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TenantManagementPage from './page';
import api from '@/lib/api';

// Mock the API client
jest.mock('@/lib/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => {
  const actual = jest.requireActual('framer-motion');
  return {
    ...actual,
    AnimatePresence: ({ children }: any) => <>{children}</>,
    motion: {
      div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
  };
});

describe('TenantManagementPage', () => {
  const mockTenants = [
    { id: '1', name: 'Acme Corp', slug: 'acme', status: 'ACTIVE', _count: { users: 10, courses: 5 }, createdAt: new Date().toISOString() },
    { id: '2', name: 'Globex', slug: 'globex', status: 'SUSPENDED', _count: { users: 2, courses: 1 }, createdAt: new Date().toISOString() },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    // Prevent window.confirm and alert from blocking tests
    window.confirm = jest.fn(() => true);
    window.alert = jest.fn();
  });

  it('renders tenant list correctly', async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({ data: { data: mockTenants } });

    render(<TenantManagementPage />);

    // Wait for loading to finish
    await waitFor(() => {
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
      expect(screen.getByText('Globex')).toBeInTheDocument();
    });

    expect(screen.getByText('acme')).toBeInTheDocument();
  });

  it('filters tenants based on search input', async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({ data: { data: mockTenants } });

    render(<TenantManagementPage />);
    await waitFor(() => expect(screen.getByText('Acme Corp')).toBeInTheDocument());

    const searchInput = screen.getByPlaceholderText(/Search institutions/i);
    fireEvent.change(searchInput, { target: { value: 'globex' } });

    expect(screen.getByText('Globex')).toBeInTheDocument();
    expect(screen.queryByText('Acme Corp')).not.toBeInTheDocument();
  });

  it('opens provision modal and creates a tenant', async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({ data: { data: mockTenants } });
    (api.post as jest.Mock).mockResolvedValueOnce({}); // Create success

    render(<TenantManagementPage />);
    await waitFor(() => expect(screen.getByText('Acme Corp')).toBeInTheDocument());

    // Open modal
    fireEvent.click(screen.getByText(/Provision New Tenant/i));
    
    // Check if modal is open
    expect(screen.getByPlaceholderText('e.g. Acme University')).toBeInTheDocument();

    // Fill form
    fireEvent.change(screen.getByPlaceholderText('e.g. Acme University'), { target: { value: 'New Univ' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. acme-univ'), { target: { value: 'new-univ' } });
    fireEvent.change(screen.getByPlaceholderText('admin@acme.edu'), { target: { value: 'admin@new.edu' } });
    
    // Fill the required name fields by querying the adjacent inputs (since they lack placeholders)
    const inputs = screen.getAllByRole('textbox');
    // inputs[0] is search, [1] is name, [2] is slug, [3] is email, [4] is firstname, [5] is lastname
    fireEvent.change(inputs[4], { target: { value: 'John' } });
    fireEvent.change(inputs[5], { target: { value: 'Doe' } });

    // Ensure api.get is mocked again for the refresh after create
    (api.get as jest.Mock).mockResolvedValueOnce({ data: { data: [...mockTenants, { name: 'New Univ', slug: 'new-univ' }] } });

    // Submit form
    const form = screen.getByRole('button', { name: /Provision Tenant/i }).closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/tenants', expect.objectContaining({
        name: 'New Univ',
        slug: 'new-univ',
        adminEmail: 'admin@new.edu',
        adminFirstName: 'John',
        adminLastName: 'Doe',
      }));
    });
  });

  it('allows impersonating a tenant', async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({ data: { data: mockTenants } });
    (api.post as jest.Mock).mockResolvedValueOnce({}); // Impersonate success

    render(<TenantManagementPage />);
    await waitFor(() => expect(screen.getByText('Acme Corp')).toBeInTheDocument());

    const impersonateButtons = screen.getAllByText(/Impersonate/i);
    fireEvent.click(impersonateButtons[0]);

    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/tenants/1/impersonate');
      expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Impersonation successful'));
    });
  });
});
