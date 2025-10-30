// src/Task.js
export class Task {
  constructor(id, title, done = false) {
    this.id = String(id);
    this.title = String(title).trim();
    this.done = Boolean(done);
  }

  toggle() {
    this.done = !this.done;
  }

  toJSON() {
    // Control how JSON.stringify serializes Task
    const base = { id: this.id, title: this.title, done: this.done };
    // TimedTask will add its own fields
    return base;
  }

  static from(obj) {
    if (!obj) return null;
    // If object has a due field, restore as TimedTask
    if (obj.due) {
      return new TimedTask(obj.id, obj.title, obj.done, obj.due);
    }
    return new Task(obj.id, obj.title, obj.done);
  }
}

export class TimedTask extends Task {
  constructor(id, title, done = false, due = null) {
    super(id, title, done);
    // Store due as ISO string or null
    this.due = due ? String(due) : null;
  }

  isOverdue() {
    if (this.done) return false;
    if (!this.due) return false;
    const dueTs = Date.parse(this.due);
    if (Number.isNaN(dueTs)) return false;
    return Date.now() > dueTs;
  }

  toJSON() {
    const base = super.toJSON();
    if (this.due) base.due = this.due;
    return base;
  }
}
