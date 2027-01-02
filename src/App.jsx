import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Link, Navigate, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/layout/ProtectedRoutes';
import AdminRoute from './components/layout/AdminRoute';
import StaffRoute from './components/layout/StaffRoute';
import Home from './pages/Home';

// Every page except Home loads on demand, so the first visit stays fast.
const About = lazy(() => import('./pages/About'));
const RecruitmentServices = lazy(() => import('./pages/RecruitmentServices'));
const Faq = lazy(() => import('./pages/Faq'));
const Contact = lazy(() => import('./pages/Contact'));
const Services = lazy(() => import('./pages/Services'));
const LoanServices = lazy(() => import('./pages/LoanServices'));
const Tax = lazy(() => import('./pages/Tax'));
const TaxCalculator = lazy(() => import('./pages/TaxCalculator.jsx'));
const EMICalculator = lazy(() => import('./pages/EMICalculator.jsx'));
const ApplyForm = lazy(() => import('./pages/ApplyForm.jsx'));
const LegalPages = lazy(() => import('./pages/LegalPages.jsx'));
const PostJobForm = lazy(() => import('./pages/PostJobForm.jsx'));
const Login = lazy(() => import('./pages/Login'));
const JobBoard = lazy(() => import('./pages/JobBoard.jsx'));
const AddLoanOffer = lazy(() => import('./pages/AddLoanOffer.jsx'));
const LoanOffers = lazy(() => import('./pages/LoanOffers.jsx'));
const AdminApplications = lazy(() => import('./pages/AdminApplication.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const LoanApplyForm = lazy(() => import('./pages/LoanApplyForm.jsx'));
const AdminLoanApplications = lazy(() => import('./pages/AdminLoanApplications.jsx'));
const GenericApplyForm = lazy(() => import('./pages/GenericApplyForm.jsx'));
const AdminGenericApplications = lazy(() => import('./pages/AdminGenericApplications.jsx'));
const Calculators = lazy(() => import('./pages/Calculators.jsx'));
const InvestmentCalculator = lazy(() => import('./pages/InvestmentCalculator.jsx'));
const HealthInsuranceCalculator = lazy(() => import('./pages/HealthInsuranceCalculator.jsx'));
const InvestmentServices = lazy(() => import('./pages/InvestmentServices.jsx'));
const GstCalculator = lazy(() => import('./pages/GstCalculator.jsx'));
const LoanEligibilityCalculator = lazy(() => import('./pages/LoanEligibilityCalculator.jsx'));
const HraCalculator = lazy(() => import('./pages/HraCalculator.jsx'));
const GoalCalculator = lazy(() => import('./pages/GoalCalculator.jsx'));
const AdminCalculatorLeads = lazy(() => import('./pages/AdminCalculatorLeads.jsx'));
const StaffWork = lazy(() => import('./pages/StaffWork.jsx'));
const AdminStaff = lazy(() => import('./pages/AdminStaff.jsx'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Loading">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-100 border-t-teal-600"></div>
  </div>
);

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <h1 className="text-3xl text-slate-800 mb-3">Page not found</h1>
    <p className="text-slate-500 mb-6">This link may be old or mistyped.</p>
    <Link to="/" className="px-6 py-3 bg-teal-600 text-white rounded-xl font-bold">Go to home page</Link>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={<Home />}
            />
            <Route path="/about" element={<About />} />
            <Route path="/recruitment" element={<ProtectedRoute><RecruitmentServices /></ProtectedRoute>} />
            <Route path="/loans" element={<ProtectedRoute><LoanServices /></ProtectedRoute>} />
            <Route path="/investment" element={<ProtectedRoute><InvestmentServices /></ProtectedRoute>} />
            <Route path="/services" element={<ProtectedRoute><Services /></ProtectedRoute>} />
            <Route path="/faq" element={<ProtectedRoute><Faq /></ProtectedRoute>} />
            <Route path="/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
            {/* The upload page never sent files anywhere, so it is off until real storage exists. */}
            <Route path="/upload" element={<Navigate to="/contact" replace />} />
            {/* Calculators are open to everyone; each form asks for a name and number. */}
            <Route path="/calculators" element={<Calculators />} />
            <Route path="/gst-calculator" element={<GstCalculator />} />
            <Route path="/hra-calculator" element={<HraCalculator />} />
            <Route path="/goal-calculator" element={<GoalCalculator />} />
            <Route path="/loans/eligibility" element={<LoanEligibilityCalculator />} />
            <Route path="/investment-calculator" element={<InvestmentCalculator />} />
            <Route path="/health-insurance-calculator" element={<HealthInsuranceCalculator />} />
            <Route path="/admin/calculatorleads" element={<AdminRoute><AdminCalculatorLeads /></AdminRoute>} />
            <Route path="/tax" element={<ProtectedRoute><Tax /></ProtectedRoute>} />
            <Route path="/calculator" element={<TaxCalculator />} />
            <Route path="/loans/calculate" element={<EMICalculator />} />
            <Route path="/apply" element={<ProtectedRoute><ApplyForm /></ProtectedRoute>} />
            <Route path="/genericapply" element={<ProtectedRoute><GenericApplyForm /></ProtectedRoute>} />
            
            <Route path="/jobs" element={<ProtectedRoute><JobBoard /></ProtectedRoute>} />
            <Route path="/terms" element={<LegalPages page="terms" />} />
            <Route path="/privacy" element={<LegalPages page="privacy" />} />
            <Route path="/jobpost" element={<AdminRoute><PostJobForm /></AdminRoute>} />
            <Route path="/addloan" element={<AdminRoute><AddLoanOffer /></AdminRoute>} />
            <Route path="/loanoffers" element={<ProtectedRoute><LoanOffers /></ProtectedRoute>} />
            <Route path="/admin/jobapplications" element={<AdminRoute><AdminApplications /></AdminRoute>} />
            <Route path="/admin/genericjobapplications" element={<AdminRoute><AdminGenericApplications /></AdminRoute>} />
            <Route path="/admin/loanapplications" element={<AdminRoute><AdminLoanApplications /></AdminRoute>} />
            <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
            <Route path="/admin/staff" element={<AdminRoute><AdminStaff /></AdminRoute>} />
            <Route path="/staff" element={<StaffRoute><StaffWork /></StaffRoute>} />
            <Route path="/loanapply" element={<ProtectedRoute><LoanApplyForm /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
