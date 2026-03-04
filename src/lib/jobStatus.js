export const JOB_STATUS = {
  CONFIRMED: 'confirmed',
  ARRIVED_AT_MEETING_POINT: 'arrived_at_meeting_point',
  TOUR_STARTED: 'tour_started',
  TOUR_FINISHED: 'tour_finished',
  COMPLETED: 'completed',
};

/** Step index (0–4) to backend status key */
export const STEP_INDEX_TO_STATUS = [
  JOB_STATUS.CONFIRMED,
  JOB_STATUS.ARRIVED_AT_MEETING_POINT,
  JOB_STATUS.TOUR_STARTED,
  JOB_STATUS.TOUR_FINISHED,
  JOB_STATUS.COMPLETED,
];
