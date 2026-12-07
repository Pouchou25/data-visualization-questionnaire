<template>
  <div class="thankyou-wrapper">
    <div class="card">
      <div class="icon">🎉</div>
      <h1 class="heading">Thank you for participating!</h1>
      <p class="message">Your responses have been recorded. You may now close this window.</p>
    </div>
  </div>
</template>

<style scoped>
.thankyou-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: #f0f2f5;
  padding: 2rem;
  box-sizing: border-box;
}

.card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 3rem 3.5rem;
  max-width: 480px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2rem;
  text-align: center;
}

.icon {
  font-size: 3.5rem;
  line-height: 1;
}

.heading {
  font-size: 1.6rem;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0;
}

.message {
  font-size: 1rem;
  color: #666;
  margin: 0;
  line-height: 1.6;
}
</style>
