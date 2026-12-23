<div
	class="backdrop"
	aria-hidden="true"
>
	<div class="backdrop--orb backdrop--orb-1"></div>
	<div class="backdrop--orb backdrop--orb-2"></div>
	<div class="backdrop--orb backdrop--orb-3"></div>
	<div class="backdrop--grid"></div>
</div>

<style>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background: var(--backdrop-bg);
}

.backdrop--orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: var(--backdrop-orb-opacity, 0.45);
  will-change: transform;
  animation: backdrop-float 18s ease-in-out infinite alternate;
}

.backdrop--orb-1 {
  top: -18rem;
  right: -10rem;
  width: 38rem;
  height: 38rem;
  background: radial-gradient(circle at 30% 30%, #7375e1, #393778 65%, transparent 75%);
}

.backdrop--orb-2 {
  bottom: -22rem;
  left: -12rem;
  width: 44rem;
  height: 44rem;
  background: radial-gradient(circle at 60% 40%, #5e57d4, #423d96 55%, transparent 75%);
  animation-delay: -6s;
  animation-duration: 22s;
}

.backdrop--orb-3 {
  top: 35%;
  left: 55%;
  width: 26rem;
  height: 26rem;
  background: radial-gradient(circle, #8e97eb, transparent 70%);
  opacity: 0.22;
  animation-delay: -11s;
  animation-duration: 26s;
}

.backdrop--grid {
  position: absolute;
  inset: -35%;
  background-image:
    linear-gradient(var(--backdrop-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--backdrop-grid) 1px, transparent 1px);
  background-size: 58px 58px;
  mask-image: radial-gradient(ellipse 55% 55% at 50% 50%, black 30%, transparent 78%);
  transform: rotate(45deg);
}

@keyframes backdrop-float {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    transform: translate3d(2.5rem, 1.5rem, 0) scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .backdrop--orb {
    animation: none;
  }
}
</style>
