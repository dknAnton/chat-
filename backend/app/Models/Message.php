<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = ['dialog_id', 'role', 'content', 'tokens'];

    public function dialog()
    {
        return $this->belongsTo(Dialog::class);
    }
}
