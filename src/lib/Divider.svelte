<script lang="ts">
  const wave = 'M2 6 C4.7 2.8 8.3 3.1 11.0 5.8 C14.8 8.1 19.9 8.0 23.7 6.2 C27.9 3.3 33.4 3.4 37.5 6.3 C41.7 8.8 47.3 8.6 51.5 5.6 C56.1 3.2 62.3 3.4 66.9 5.7 C71.1 8.8 76.6 8.8 80.8 6.1 C84.2 3.9 88.9 3.8 92.4 6.3 C95.7 8.4 100.1 8.2 103.4 5.8 C107.7 2.9 113.3 3.1 117.5 5.6 C121.3 8.4 126.3 7.9 130.1 5.8 C133.6 4.2 138.2 4.0 141.7 6.1 C144.7 8.0 148.8 8.1 151.8 5.8 C155.2 3.5 159.8 3.9 163.2 6.1 C166.8 9.0 171.7 9.0 175.4 6.1 C179.1 3.3 184.1 3.5 187.9 6.4 C191.1 8.4 195.4 8.4 198.7 5.9 C203.0 3.2 208.8 2.8 213.2 5.7 C216.8 8.0 221.5 7.5 225.1 5.7 C229.1 4.4 234.5 4.1 238.5 6.0 C243.1 9.2 249.3 9.2 253.9 6.3 C258.2 4.0 264.0 3.8 268.3 5.6 C271.0 8.7 274.6 8.5 277.3 5.8 C281.4 4.0 286.9 4.1 291.1 6.3 C295.7 7.3 301.8 7.9 306.4 6.0 C310.4 3.2 315.8 2.8 319.8 5.6 C324.5 8.3 330.9 8.3 335.6 6.1 C338.7 3.7 342.9 3.7 346.1 5.6 C350.3 8.1 355.9 8.5 360.1 5.6 C363.0 3.1 367.0 3.6 370.0 6.3 C374.5 9.3 380.5 9.1 385.0 6.4 C388.2 3.2 392.5 3.1 395.7 6.3 C399.3 8.9 404.0 9.1 398.0 6.0';
</script>

<div class="divider" aria-hidden="true">
  <svg viewBox="0 0 400 12" preserveAspectRatio="xMidYMid meet">
    <defs>
      <filter id="pencil" x="-2%" y="-50%" width="104%" height="200%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" />
      </filter>
    </defs>
    <path class="main" d={wave} filter="url(#pencil)" />
    <path class="ghost" d={wave} filter="url(#pencil)" />
  </svg>
</div>

<style>
  .divider {
    display: flex;
    justify-content: center;
    padding-block: 1.25rem;
  }
  svg {
    display: block;
    width: 40%;
    height: auto;
    overflow: visible;
  }
  path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .main {
    stroke: rgb(65 64 66 / 0.55);
    stroke-width: 1.1;
  }
  .ghost {
    stroke: rgb(65 64 66 / 0.25);
    stroke-width: 0.7;
    transform: translate(0.6px, 0.5px);
  }
</style>
