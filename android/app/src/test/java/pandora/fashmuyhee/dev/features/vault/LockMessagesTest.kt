package pandora.fashmuyhee.dev.features.vault

import org.junit.Assert.assertEquals
import org.junit.Test
import pandora.fashmuyhee.dev.services.UnlockResult

/** Lock-screen wording for wrong tries, blocks and waits. */
class LockMessagesTest {
    @Test fun wrongTriesCountDownThenStop() {
        assertEquals("Wrong passcode · 4 tries left", attemptMessage(UnlockResult.WRONG, 1))
        assertEquals("Wrong passcode · 1 try left", attemptMessage(UnlockResult.WRONG, 4))
        assertEquals("Wrong passcode", attemptMessage(UnlockResult.WRONG, 7))
        assertEquals("", attemptMessage(UnlockResult.BLOCKED, 5))
        assertEquals("This vault needs its recovery phrase on this phone", attemptMessage(UnlockResult.NOTREADY, 0))
    }
    @Test fun waitRoundsUpToTheSecond() {
        assertEquals("0:30", formatWait(29_001)); assertEquals("1:05", formatWait(65_000)); assertEquals("0:00", formatWait(-5))
    }
}
