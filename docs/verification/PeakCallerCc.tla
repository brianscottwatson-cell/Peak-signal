------------------------------ MODULE PeakCallerCc ------------------------------
\* Model of voice/voice-ara.ts hangup recipients.
\* The hangup summary never copies the caller. log_qualification,
\* confirm_lead, and note_booking_request may store an email as data
\* only. book_intro, send_contact, and send_booking_link are gone.

EXTENDS Integers

VARIABLES emailLogged, confirmed, callerRecipient, mailed

vars == <<emailLogged, confirmed, callerRecipient, mailed>>

Init ==
  /\ emailLogged = FALSE
  /\ confirmed = FALSE
  /\ callerRecipient = FALSE
  /\ mailed = FALSE

LogEmail ==
  /\ ~mailed
  /\ emailLogged' = TRUE
  /\ UNCHANGED <<confirmed, callerRecipient, mailed>>

NoteBooking ==
  /\ ~mailed
  /\ emailLogged' = TRUE
  /\ UNCHANGED <<confirmed, callerRecipient, mailed>>

Confirm ==
  /\ ~mailed
  /\ confirmed' = TRUE
  /\ UNCHANGED <<emailLogged, callerRecipient, mailed>>

\* Hangup summary. The caller is never a recipient, even after confirm.
Hangup ==
  /\ ~mailed
  /\ mailed' = TRUE
  /\ callerRecipient' = FALSE
  /\ UNCHANGED <<emailLogged, confirmed>>

Next ==
  \/ LogEmail
  \/ NoteBooking
  \/ Confirm
  \/ Hangup
  \/ UNCHANGED vars

Spec == Init /\ [][Next]_vars

\* The caller is never copied on the summary.
NeverCallerRecipient == ~callerRecipient

=============================================================================
