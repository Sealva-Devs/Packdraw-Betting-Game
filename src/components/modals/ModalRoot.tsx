// components/modals/ModalRoot.tsx
'use client'

import { useModalStore } from '@/store/modal.store'
import AuthModal from './AuthModal'
import PackItemModal from './PackItemModal'
import DepositModal from './DepositModal'
import CartModal from './CartModal'
import WithdrawModal from './WithdrawModal'
import JackpotModal from './JackpotModal'

export default function ModalRoot() {
  const { modal, modalProps, close } = useModalStore()

  if (!modal) return null

  return (
    <>
      {(modal === 'login' || modal === 'signup') && (
        <AuthModal type={modal === 'login' ? 'login' : 'signup'} onClose={close} />
      )}
      {modal === 'pack-item' && (
        <PackItemModal />
      )}
      {modal === 'deposit' && (
        <DepositModal onClose={close} />
      )}
      {modal === 'cart' && (
        <CartModal onClose={close} />
      )}
      {modal === 'withdraw' && (
        <WithdrawModal
          onClose={close}
          totalAmount={modalProps?.totalAmount || 0}
          cartItemIds={modalProps?.cartItemIds || []}
        />
      )}
      {modal === 'jackpot' && (
        <JackpotModal
          onClose={close}
          segments={modalProps?.segments || []}
          badges={modalProps?.badges || []}
          ticketNumber={modalProps?.ticketNumber}
          winnerId={modalProps?.winnerId}
          spinDurationMs={modalProps?.spinDurationMs}
          onFinished={modalProps?.onFinished}
        />
      )}
    </>
  )
}
