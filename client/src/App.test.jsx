import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import * as applicationsApi from './api/applications'
import * as authApi from './api/auth'

vi.mock('./api/applications', () => ({
  fetchApplicationStats: vi.fn(),
  fetchApplications: vi.fn(),
  fetchApplication: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  updateApplicationStatus: vi.fn(),
  deleteApplication: vi.fn(),
}))

vi.mock('./api/auth', () => ({
  fetchCurrentUser: vi.fn(),
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  logoutUser: vi.fn(),
}))

const testUser = { id: 'user-id', fullName: 'Alex Example', email: 'alex@example.com' }

beforeEach(() => {
  authApi.fetchCurrentUser.mockResolvedValue(testUser)
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('ApplyTrack application', () => {
  it('renders the landing page sections and illustrative preview', () => {
    render(<MemoryRouter><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: /your next opportunity/i })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /less juggling/i })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /a clearer search/i })).toBeTruthy()
    expect(screen.getByText('SAMPLE PREVIEW')).toBeTruthy()
    expect(screen.getByRole('link', { name: /explore features/i }).getAttribute('href')).toBe('#features')
  })

  it('navigates an authenticated user from Get started to the API-backed dashboard', async () => {
    applicationsApi.fetchApplicationStats.mockResolvedValue({
      total: 3,
      statuses: {
        Applied: 1,
        Shortlisted: 1,
        Interview: 0,
        Selected: 1,
        Rejected: 0,
      },
      recent: [{
        _id: 'recent-id',
        companyName: 'Northstar',
        roleTitle: 'Product Designer',
        status: 'Interview',
        appliedDate: '2026-03-01',
      }],
      upcomingInterviews: [{
        _id: 'interview-id',
        companyName: 'Vertex Labs',
        roleTitle: 'Frontend Engineer',
        interviewDate: '2026-04-15',
      }],
    })

    render(<MemoryRouter><App /></MemoryRouter>)

    fireEvent.click(screen.getAllByRole('link', { name: /get started/i })[1])

    expect(await screen.findByText('3')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Welcome back, Alex!' })).toBeTruthy()
    expect(screen.getByText('Northstar')).toBeTruthy()
    expect(screen.getByText('Vertex Labs')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Application progress' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Upcoming interviews' })).toBeTruthy()
    expect(applicationsApi.fetchApplicationStats).toHaveBeenCalled()
  })

  it('sends an unauthenticated visitor from Get started to registration', async () => {
    authApi.fetchCurrentUser.mockResolvedValueOnce(null)
    render(<MemoryRouter><App /></MemoryRouter>)

    fireEvent.click(screen.getAllByRole('link', { name: /get started/i })[1])
    expect(await screen.findByRole('heading', { name: 'Create your account' })).toBeTruthy()
    expect(screen.getByLabelText('Full name')).toBeTruthy()
  })

  it('redirects unauthenticated users from protected pages to login', async () => {
    authApi.fetchCurrentUser.mockResolvedValueOnce(null)
    render(
      <MemoryRouter initialEntries={['/applications']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Sign in to your account' })).toBeTruthy()
    expect(applicationsApi.fetchApplications).not.toHaveBeenCalled()
  })

  it('submits registration and authenticates the created user', async () => {
    authApi.registerUser.mockResolvedValue(testUser)
    applicationsApi.fetchApplicationStats.mockResolvedValue({
      total: 0,
      statuses: { Applied: 0, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
    })
    authApi.fetchCurrentUser.mockResolvedValueOnce(null)

    render(<MemoryRouter initialEntries={['/register']}><App /></MemoryRouter>)
    fireEvent.change(await screen.findByLabelText('Full name'), { target: { value: 'Alex Example' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'alex@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'A-strong-password-2026' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'A-strong-password-2026' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => expect(authApi.registerUser).toHaveBeenCalledWith({
      fullName: 'Alex Example',
      email: 'alex@example.com',
      password: 'A-strong-password-2026',
      confirmPassword: 'A-strong-password-2026',
    }))
    expect(await screen.findByRole('heading', { name: 'Welcome back, Alex!' })).toBeTruthy()
  })

  it('validates password confirmation and prevents an invalid registration request', async () => {
    authApi.fetchCurrentUser.mockResolvedValueOnce(null)
    render(<MemoryRouter initialEntries={['/register']}><App /></MemoryRouter>)

    fireEvent.change(await screen.findByLabelText('Full name'), { target: { value: 'Alex Example' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'alex@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'A-strong-password-2026' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'different-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Passwords do not match.')).toBeTruthy()
    expect(authApi.registerUser).not.toHaveBeenCalled()
  })

  it('submits login and redirects to the dashboard', async () => {
    authApi.loginUser.mockResolvedValue(testUser)
    applicationsApi.fetchApplicationStats.mockResolvedValue({
      total: 0,
      statuses: { Applied: 0, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
    })
    authApi.fetchCurrentUser.mockResolvedValueOnce(null)

    render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>)
    fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: 'alex@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(authApi.loginUser).toHaveBeenCalledWith({
      email: 'alex@example.com',
      password: 'secret',
    }))
    expect(await screen.findByRole('heading', { name: 'Welcome back, Alex!' })).toBeTruthy()
  })

  it('keeps the session visible and allows retry when logout fails', async () => {
    authApi.logoutUser.mockRejectedValue(new Error('Network unavailable'))
    applicationsApi.fetchApplicationStats.mockResolvedValue({
      total: 0,
      statuses: { Applied: 0, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
    })
    render(<MemoryRouter initialEntries={['/dashboard']}><App /></MemoryRouter>)

    fireEvent.click(await screen.findByRole('button', { name: /alex example/i }))
    fireEvent.click(screen.getByRole('menuitem', { name: /log out/i }))

    expect((await screen.findByRole('alert')).textContent).toContain('Could not contact the server to end your session.')
    expect(screen.getByRole('heading', { name: 'Welcome back, Alex!' })).toBeTruthy()
    expect(authApi.logoutUser).toHaveBeenCalledTimes(1)
  })

  it('shows an actionable dashboard empty state when the user has no applications', async () => {
    applicationsApi.fetchApplicationStats.mockResolvedValue({
      total: 0,
      statuses: { Applied: 0, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
      recent: [],
      upcomingInterviews: [],
    })
    render(<MemoryRouter initialEntries={['/dashboard']}><App /></MemoryRouter>)

    expect(await screen.findByRole('heading', { name: 'Your journey starts here' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /add your first application/i }).getAttribute('href')).toBe('/applications/new')
  })

  it('allows retrying a failed dashboard request', async () => {
    applicationsApi.fetchApplicationStats
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({
        total: 0,
        statuses: { Applied: 0, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
        recent: [],
        upcomingInterviews: [],
      })
    render(<MemoryRouter initialEntries={['/dashboard']}><App /></MemoryRouter>)

    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('heading', { name: 'Your journey starts here' })).toBeTruthy()
    expect(applicationsApi.fetchApplicationStats).toHaveBeenCalledTimes(2)
  })

  it('keeps the existing applications route and empty state', async () => {
    applicationsApi.fetchApplications.mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, pages: 0 },
    })
    applicationsApi.fetchApplicationStats.mockResolvedValue({
      total: 0,
      statuses: { Applied: 0, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
      recent: [],
      upcomingInterviews: [],
    })

    render(
      <MemoryRouter initialEntries={['/applications']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Your Applications' })).toBeTruthy()
    expect(await screen.findByRole('heading', { name: 'Your journey starts here.' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Add your first application' })).toBeTruthy()
    expect(applicationsApi.fetchApplications).toHaveBeenCalled()
  })

  it('creates an application through the existing form and API', async () => {
    applicationsApi.createApplication.mockResolvedValue({ _id: 'new-id' })
    applicationsApi.fetchApplications.mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, pages: 0 },
    })

    render(
      <MemoryRouter initialEntries={['/applications/new']}>
        <App />
      </MemoryRouter>,
    )

    fireEvent.change(await screen.findByLabelText(/Company name/), { target: { value: 'Northstar' } })
    fireEvent.change(screen.getByLabelText(/Role title/), { target: { value: 'Frontend Engineer' } })
    fireEvent.change(screen.getByLabelText(/Applied date/), { target: { value: '2026-03-01' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save application' }))

    await waitFor(() => expect(applicationsApi.createApplication).toHaveBeenCalledWith(
      expect.objectContaining({
        companyName: 'Northstar',
        roleTitle: 'Frontend Engineer',
        appliedDate: '2026-03-01',
      }),
    ))
    expect(await screen.findByRole('heading', { name: 'Your Applications' })).toBeTruthy()
  })

  it('shows server validation errors next to the affected form field', async () => {
    applicationsApi.createApplication.mockRejectedValue({
      response: {
        data: {
          message: 'Validation failed',
          errors: [{ field: 'companyName', message: 'Company name is already in use' }],
        },
      },
    })

    render(
      <MemoryRouter initialEntries={['/applications/new']}>
        <App />
      </MemoryRouter>,
    )

    fireEvent.change(await screen.findByLabelText(/Company name/), { target: { value: 'Northstar' } })
    fireEvent.change(screen.getByLabelText(/Role title/), { target: { value: 'Frontend Engineer' } })
    fireEvent.change(screen.getByLabelText(/Applied date/), { target: { value: '2026-03-01' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save application' }))

    expect(await screen.findByText('Company name is already in use')).toBeTruthy()
    expect(screen.getByLabelText(/Company name/).getAttribute('aria-invalid')).toBe('true')
  })

  it('loads and updates an existing application through the edit route', async () => {
    applicationsApi.fetchApplication.mockResolvedValue({
      _id: 'application-id',
      companyName: 'Northstar',
      roleTitle: 'Frontend Engineer',
      status: 'Applied',
      appliedDate: '2026-03-01T00:00:00.000Z',
      interviewDate: null,
      notes: 'Initial note',
    })
    applicationsApi.updateApplication.mockResolvedValue({})
    applicationsApi.fetchApplications.mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, pages: 0 },
    })

    render(
      <MemoryRouter initialEntries={['/applications/application-id/edit']}>
        <App />
      </MemoryRouter>,
    )

    fireEvent.change(await screen.findByLabelText('Notes'), { target: { value: 'Updated interview prep' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save application' }))

    await waitFor(() => expect(applicationsApi.updateApplication).toHaveBeenCalledWith(
      'application-id',
      expect.objectContaining({ notes: 'Updated interview prep' }),
    ))
    expect(await screen.findByRole('heading', { name: 'Your Applications' })).toBeTruthy()
  })

  it('keeps search, status update, and delete actions connected to the API', async () => {
    applicationsApi.fetchApplicationStats.mockResolvedValue({
      total: 1,
      statuses: { Applied: 1, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
    })
    applicationsApi.fetchApplications.mockResolvedValue({
      data: [{
        _id: 'application-id',
        companyName: 'Northstar',
        roleTitle: 'Frontend Engineer',
        status: 'Applied',
        appliedDate: '2026-03-01T00:00:00.000Z',
        interviewDate: null,
        notes: 'Prepare portfolio',
      }],
      pagination: { page: 1, limit: 100, total: 1, pages: 1 },
    })
    applicationsApi.updateApplicationStatus.mockResolvedValue({})
    applicationsApi.deleteApplication.mockResolvedValue()

    render(
      <MemoryRouter initialEntries={['/applications']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Northstar')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Search company'), { target: { value: 'North' } })
    await waitFor(() => expect(applicationsApi.fetchApplications).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'North', sort: 'newest', limit: 100 }),
    ))

    fireEvent.change(screen.getByLabelText('Application status'), { target: { value: 'Interview' } })
    fireEvent.change(screen.getByLabelText('Sort by application date'), { target: { value: 'oldest' } })
    await waitFor(() => expect(applicationsApi.fetchApplications).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'North', status: 'Interview', sort: 'oldest', limit: 100 }),
    ))

    fireEvent.change(screen.getByLabelText('Change status for Northstar'), { target: { value: 'Interview' } })
    await waitFor(() => expect(applicationsApi.updateApplicationStatus).toHaveBeenCalledWith(
      'application-id',
      'Interview',
    ))

    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    await waitFor(() => expect(applicationsApi.fetchApplications).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: undefined, status: undefined, sort: 'newest', limit: 100 }),
    ))

    fireEvent.click(screen.getByRole('button', { name: 'Delete Northstar' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(applicationsApi.deleteApplication).toHaveBeenCalledWith('application-id'))
    expect((await screen.findByRole('status')).textContent).toContain('Northstar application deleted.')
  })
})
