import { calculateRentalFee } from './rentalModel.js';
import {
  getRentalDetails,
  onRentalInput,
  onRentalSubmit,
  showEstimate,
  showMessage,
  showPrompt,
} from './rentalView.js';

onRentalInput(showPrompt);

onRentalSubmit((event) => {
  event.preventDefault();

  try {
    showEstimate(calculateRentalFee(getRentalDetails()));
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    showMessage(error.message);
  }
});
