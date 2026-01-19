# MongoDB Change Stream onClose Bug

Change streams don't trigger `close` event when MongoDB stops.

## Tested Versions

- 3.3.0-beta2 
- 3.3.5 
- 3.6.0
- 3.7.3 
- 5.0.0
- 6.0.0
- 7.0.0

None trigger close or error events.
