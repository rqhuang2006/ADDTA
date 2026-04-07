import pytest
from addta.risk_brain.core import TrustState, TrustStateManager


class TestTrustState:
    def test_trust_state_constants(self):
        assert TrustState.GREEN == "green"
        assert TrustState.YELLOW == "yellow"
        assert TrustState.RED == "red"

    def test_is_valid_valid_states(self):
        assert TrustState.is_valid("green") is True
        assert TrustState.is_valid("yellow") is True
        assert TrustState.is_valid("red") is True

    def test_is_valid_invalid_states(self):
        assert TrustState.is_valid("invalid") is False
        assert TrustState.is_valid("") is False
        assert TrustState.is_valid("GREEN") is False


class TestTrustStateManager:
    def test_initial_state(self):
        manager = TrustStateManager()
        assert manager.get_state() == TrustState.GREEN

    def test_set_valid_state(self):
        manager = TrustStateManager()
        assert manager.set_state("yellow") is True
        assert manager.get_state() == TrustState.YELLOW

    def test_set_invalid_state(self):
        manager = TrustStateManager()
        assert manager.set_state("invalid") is False
        assert manager.get_state() == TrustState.GREEN

    def test_callback_registration(self):
        manager = TrustStateManager()
        callback_calls = []

        def test_callback(old, new, reason):
            callback_calls.append((old, new, reason))

        manager.register_callback(test_callback)
        manager.set_state("yellow")

        assert len(callback_calls) == 1
        assert callback_calls[0] == (TrustState.GREEN, TrustState.YELLOW, "")

    def test_callback_unregistration(self):
        manager = TrustStateManager()

        def test_callback(old, new, reason):
            pass

        manager.register_callback(test_callback)
        manager.unregister_callback(test_callback)
        manager.set_state("yellow")

        assert manager.get_state() == TrustState.YELLOW

    def test_reset(self):
        manager = TrustStateManager()
        manager.set_state("red")
        assert manager.get_state() == TrustState.RED
        manager.reset()

        assert manager.get_state() == TrustState.GREEN


class TestTrustStateManagerEdgeCases:
    def test_callback_exception_handling(self):
        manager = TrustStateManager()

        def failing_callback(old, new, reason):
            raise RuntimeError("Callback failed")

        manager.register_callback(failing_callback)
        result = manager.set_state("yellow")

        assert result is True
        assert manager.get_state() == "yellow"

    def test_multiple_callbacks_called(self):
        manager = TrustStateManager()
        call_count = [0, 0]

        def callback1(old, new, reason):
            call_count[0] += 1

        def callback2(old, new, reason):
            call_count[1] += 1

        manager.register_callback(callback1)
        manager.register_callback(callback2)
        manager.set_state("yellow")

        assert call_count[0] == 1
        assert call_count[1] == 1

    def test_callback_exception_does_not_affect_other_callbacks(self):
        manager = TrustStateManager()
        calls = []

        def failing_callback(old, new, reason):
            if new == "yellow":
                raise RuntimeError("Fail on yellow")

        def success_callback(old, new, reason):
            calls.append(new)

        manager.register_callback(failing_callback)
        manager.register_callback(success_callback)

        manager.set_state("yellow")

        assert "yellow" in calls
