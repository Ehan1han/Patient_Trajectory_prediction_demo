import React, { useState } from 'react';
import Layout from './components/Layout';
import PatientLayout from './components/PatientLayout';
import Overview from './pages/Overview';
import StudyIntent from './pages/StudyIntent';
import CohortBuilder from './pages/CohortBuilder';
import EndpointStudio from './pages/EndpointStudio';
import ThresholdTuning from './pages/ThresholdTuning';
import CohortProfile from './pages/CohortProfile';
import Representativeness from './pages/Representativeness';

const COHORT_TABS = ['cohort-draft', 'cohort-rules', 'cohort-risk', 'cohort-hybrid'];

export default function App() {
  const [workspace, setWorkspace] = useState('cohort'); // 'cohort' | 'patient'
  const [page, setPage] = useState('overview');
  const [drawerContent, setDrawerContent] = useState(null);

  // Patient workspace state
  const [patientTab, setPatientTab] = useState('search');
  const [selectedPatient, setSelectedPatient] = useState(null);

  const switchToPatientWorkspace = () => {
    setWorkspace('patient');
    setPatientTab('search');
  };

  const switchToCohortWorkspace = () => {
    setWorkspace('cohort');
  };

  const renderPage = () => {
    if (COHORT_TABS.includes(page)) {
      return <CohortBuilder tab={page} setPage={setPage} />;
    }
    switch (page) {
      case 'overview': return <Overview setPage={setPage} setDrawerContent={setDrawerContent} />;
      case 'intent': return <StudyIntent setPage={setPage} />;
      case 'endpoints': return <EndpointStudio setDrawerContent={setDrawerContent} />;
      case 'threshold': return <ThresholdTuning setDrawerContent={setDrawerContent} />;
      case 'cohortprofile': return <CohortProfile setDrawerContent={setDrawerContent} />;
      case 'representativeness': return <Representativeness setDrawerContent={setDrawerContent} />;
      default: return <Overview setPage={setPage} setDrawerContent={setDrawerContent} />;
    }
  };

  if (workspace === 'patient') {
    return (
      <Layout
        page={page}
        setPage={(p) => { setPage(p); switchToCohortWorkspace(); }}
        drawerContent={drawerContent}
        setDrawerContent={setDrawerContent}
        workspace={workspace}
        setWorkspace={setWorkspace}
      >
        <PatientLayout
          tab={patientTab}
          setTab={setPatientTab}
          patient={selectedPatient}
          setPatient={setSelectedPatient}
        />
      </Layout>
    );
  }

  return (
    <Layout
      page={page}
      setPage={setPage}
      drawerContent={drawerContent}
      setDrawerContent={setDrawerContent}
      workspace={workspace}
      setWorkspace={setWorkspace}
    >
      {renderPage()}
    </Layout>
  );
}
