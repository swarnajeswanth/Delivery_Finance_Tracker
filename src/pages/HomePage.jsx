import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { gsap } from 'gsap';
import Modal from '../components/common/Modal.jsx';
import SubmitAmountModal from '../components/dashboard/SubmitAmountModal.jsx';
import ClearPendingModal from '../components/dashboard/ClearPendingModal.jsx';
import TodayBalanceCard from '../components/dashboard/TodayBalanceCard.jsx';
import CashTrendChart from '../components/dashboard/CashTrendChart.jsx';
import ActiveRidersPanel from '../components/dashboard/ActiveRidersPanel.jsx';
import OutstandingPanel from '../components/dashboard/OutstandingPanel.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';

export default function HomePage() {
  const ref = useRef();
  const modal = useSelector(s => s.ui.modal);

  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current.querySelectorAll('.animate-card'),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: 'power2.out' }
    );
  }, []);

  return (
    <div ref={ref} style={{ padding: '28px 32px', minHeight: '100vh' }}>
      <PageHeader
        title="Dashboard"
        subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      />

      {/* Stats Row — reacts to chart date selection */}
      <TodayBalanceCard />

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, marginTop: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="animate-card"><CashTrendChart /></div>
          <div className="animate-card"><ActiveRidersPanel /></div>
        </div>
        <div>
          <div className="animate-card"><OutstandingPanel /></div>
        </div>
      </div>

      {modal?.type === 'submitAmount' && (
        <Modal title={modal.data?.existingTxn ? 'Edit Submitted Amount' : 'Submit Rider Amount'}>
          <SubmitAmountModal riderId={modal.data?.riderId} existingTxn={modal.data?.existingTxn} />
        </Modal>
      )}
      {modal?.type === 'clearPending' && (
        <Modal title="Clear Pending Balance">
          <ClearPendingModal transaction={modal.data?.transaction} riderName={modal.data?.riderName} />
        </Modal>
      )}
    </div>
  );
}
