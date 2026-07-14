/**
 * Re-export the session event-stream API.
 * Domain pages will subscribe here in later realtime phases.
 */
export {
  EventStreamProvider,
  useEventStream,
  useEventStreamStatus,
} from '../context/EventStreamContext';
