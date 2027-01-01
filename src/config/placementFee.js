// Job application fee terms. Change the amounts here and every page follows.
export const REGISTRATION_FEE = 500;
export const FIRST_SALARY_PERCENT = 50;
export const UPI_ID = 'nitishsaxena8-2@okhdfcbank'; // must match public/qrniyati.jpg

export const UPI_LINK =
  `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent('Nitish Saxena')}&am=${REGISTRATION_FEE}&cu=INR`;

// What is left to pay after joining: 50% of the first salary, less the fee already paid.
export const balanceAfterJoining = (firstSalary) =>
  Math.max(0, Math.round((firstSalary * FIRST_SALARY_PERCENT) / 100) - REGISTRATION_FEE);

// Stored with each application, so there is a record of what the candidate accepted.
export const feeTermsRecord = () => ({
  registrationFee: REGISTRATION_FEE,
  firstSalaryPercent: FIRST_SALARY_PERCENT,
  registrationFeeAdjusted: true,
  registrationFeeRefundable: false,
});
